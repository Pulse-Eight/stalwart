/*
 * SPDX-FileCopyrightText: 2020 Stalwart Labs <hello@stalw.art>
 *
 * SPDX-License-Identifier: AGPL-3.0-only OR LicenseRef-SEL
 */

#![warn(clippy::large_futures)]

use crate::auth::{AccessTokenInner, EmailAddress, TokenScope};
use crate::brand::BrandCache;
use crate::cache::video::VideoTokens;
use crate::manager::application::WebApplications;
use crate::network::asn::AsnGeoLookupData;
use crate::network::memory::MemoryBudget;
use crate::{
    auth::{AccountCache, DomainCache, EmailCache, MailingListCache, RoleCache},
    cache::{
        email::{IdIndex, ThreadRange},
        http_auth::{GrantRevocations, HttpAuthEntries},
        large::{LargeMessageCaches, LargeResourceCaches},
        swap::evict::SwapEviction,
    },
    config::{
        mailstore::{
            email::EmailConfig,
            imap::ImapConfig,
            scripts::Scripting,
            spamfilter::{SpamClassifier, SpamFilterConfig, SpamLookup},
        },
        smtp::auth::DkimSigners,
    },
    ipc::TrainTaskController,
    network::security::BlockedIps,
    storage::metadata::MetadataViewerCache,
};
#[cfg(feature = "exchange")]
use crate::{
    cache::{exchange::ExchangeAccountCache, exchange_sessions::ExchangeSessions},
    config::exchange::ExchangeConfig,
};
use ahash::AHashMap;
use arc_swap::ArcSwap;
use auth::oauth::config::OAuthConfig;
use calcard::common::timezone::Tz;
use compact_str::CompactString;
use config::{
    blob::BlobConfig,
    groupware::GroupwareConfig,
    mailstore::jmap::JmapConfig,
    metadata::MetadataConfig,
    network::Network,
    smtp::{
        SmtpConfig,
        resolver::{MtaStsEntry, Tlsa},
    },
    storage::Storage,
    telemetry::Metrics,
};
use gateway::resolver::{KeyCacheKey, KeyEntry};
use ipc::{BroadcastEvent, PushEvent, QueueEvent, ReportingEvent, subscribers::PushSubscribers};
use mail_auth::{Mx, Negative, RecordSet, TxtRecord};
use parking_lot::{Mutex, RwLock};
use rustls::sign::CertifiedKey;
use std::sync::atomic::AtomicU64;
use std::{
    net::{IpAddr, Ipv4Addr, Ipv6Addr},
    sync::{Arc, OnceLock, Weak, atomic::AtomicBool},
    time::Duration,
};
use store::InMemoryStore;
use tinyvec::TinyVec;
use tokio::sync::{Notify, OnceCell, Semaphore, mpsc};
use tokio_rustls::TlsConnector;
use types::{acl::AclGrant, metadata::MetadataKinds, special_use::SpecialUse};
use utils::{
    cache::{Cache, CacheWithTtl, SpillCache},
    snowflake::SnowflakeIdGenerator,
};

pub mod auth;
pub mod brand;
pub mod cache;
pub mod config;
pub mod expr;
pub mod gateway;
pub mod i18n;
pub mod ipc;
pub mod manager;
pub mod network;
pub mod scripts;
pub mod sharing;
pub mod storage;
pub mod telemetry;


pub use psl;

pub static VERSION_PRIVATE: &str = env!("CARGO_PKG_VERSION");
pub static VERSION_PUBLIC: &str = "1.0.0";

pub static USER_AGENT: &str = "Stalwart/1.0.0";
pub static DAEMON_NAME: &str = concat!("Stalwart v", env!("CARGO_PKG_VERSION"),);
pub static PROD_ID: &str = "-//Stalwart Labs//Stalwart Server//EN";

/*

Schema history:

1 - v0.12.0
2 - v0.12.4
3 - v0.13.0
4 - v0.14.0
5 - v0.15.0
6 - v0.16.0
7 - v1.0.0

*/

pub const DATABASE_SCHEMA_VERSION_BASE: u32 = 7;
pub const DATABASE_SCHEMA_OSS_FLAG: u32 = 1 << 31;

#[cfg(feature = "enterprise")]
pub const DATABASE_SCHEMA_VERSION: u32 = DATABASE_SCHEMA_VERSION_BASE;
#[cfg(not(feature = "enterprise"))]
pub const DATABASE_SCHEMA_VERSION: u32 = DATABASE_SCHEMA_VERSION_BASE | DATABASE_SCHEMA_OSS_FLAG;

pub const LONG_1D_SLUMBER: Duration = Duration::from_secs(60 * 60 * 24);
pub const LONG_1Y_SLUMBER: Duration = Duration::from_secs(60 * 60 * 24 * 365);

pub const IPC_CHANNEL_BUFFER: usize = 1024;

pub const KV_ACME: u8 = 0;
pub const KV_OAUTH: u8 = 1;
pub const KV_RATE_LIMIT_RCPT: u8 = 2;
pub const KV_RATE_LIMIT_SCAN: u8 = 3;
pub const KV_RATE_LIMIT_LOITER: u8 = 4;
pub const KV_RATE_LIMIT_AUTH: u8 = 5;
pub const KV_RATE_LIMIT_SMTP: u8 = 6;
pub const KV_RATE_LIMIT_CONTACT: u8 = 7;
pub const KV_RATE_LIMIT_HTTP_AUTHENTICATED: u8 = 8;
pub const KV_RATE_LIMIT_HTTP_ANONYMOUS: u8 = 9;
pub const KV_RATE_LIMIT_IMAP: u8 = 10;
pub const KV_QUOTA_BLOB: u8 = 11;
pub const KV_RATE_LIMIT_AVAILABILITY: u8 = 12;
pub const KV_GREYLIST: u8 = 13;
pub const KV_LOCK_QUEUE_MESSAGE: u8 = 14;
pub const KV_LOCK_TASK: u8 = 15;
pub const KV_LOCK_DAV: u8 = 16;
pub const KV_LOCK_SEARCH_INDEX: u8 = 17;
pub const KV_OAUTH_CIMD: u8 = 18;
pub const KV_RATE_LIMIT_CIMD: u8 = 19;
pub const KV_KEY_LOOKUP: u8 = 20;
pub const KV_LOCK_RESOURCE_BOOKING: u8 = 21;
#[cfg(feature = "exchange")]
pub const KV_EXCHANGE_SESSION: u8 = 23;
#[cfg(feature = "exchange")]
pub const KV_LOCK_EXCHANGE_SESSION: u8 = 24;
#[cfg(feature = "exchange")]
pub const KV_EXCHANGE_SUBMIT: u8 = 25;
#[cfg(feature = "exchange")]
pub const KV_LOCK_EXCHANGE_SUBMIT: u8 = 26;
pub const KV_LOCK_CONFIG_MIGRATION: u8 = 27;
pub const KV_RATE_LIMIT_GATEWAY: u8 = 28;
pub const KV_SCHEDULING: u8 = 29;
pub const KV_RATE_LIMIT_SCHEDULING: u8 = 30;

#[derive(Clone)]
pub struct Server {
    pub inner: Arc<Inner>,
    pub core: Arc<Core>,
}

pub struct Inner {
    pub shared_core: ArcSwap<Core>,
    pub data: Data,
    pub cache: Caches,
    pub ipc: Ipc,
}

#[allow(clippy::type_complexity)]
pub struct Data {
    pub spam_classifier: ArcSwap<SpamClassifier>,

    pub tls_certificates: ArcSwap<AHashMap<Box<str>, Arc<CertifiedKey>>>,
    pub tls_self_signed_cert: Option<Arc<CertifiedKey>>,

    pub blocked_ips: RwLock<BlockedIps>,
    pub lookup_stores: ArcSwap<AHashMap<Box<str>, InMemoryStore>>,

    pub asn_geo_data: AsnGeoLookupData,
    pub password_verifier: directory::core::verifier::PasswordVerifier,

    pub jmap_id_gen: SnowflakeIdGenerator,
    pub queue_id_gen: SnowflakeIdGenerator,
    pub span_id_gen: SnowflakeIdGenerator,
    pub registry_id_gen: SnowflakeIdGenerator,
    pub queue_status: AtomicBool,

    pub applications: WebApplications,
    pub brands: Mutex<BrandCache>,

    pub smtp_connectors: TlsConnectors,
    pub memory_budget: MemoryBudget,
    #[cfg(feature = "exchange")]
    pub exchange_sessions: ExchangeSessions,

    pub harvest_tasks: Arc<Semaphore>,
    pub video_tokens: VideoTokens,
}

pub struct Caches {
    pub swap: crate::cache::swap::SwapTier,
    pub revalidate: crate::cache::RevalidateInterval,

    pub access_tokens: SpillCache<u32, Arc<AccessTokenInner>>,
    pub http_auth: HttpAuthEntries,
    pub grant_revocations: GrantRevocations,

    pub messages: Cache<u32, Arc<MessageStoreCache>, SwapEviction>,
    pub messages_large: LargeMessageCaches,
    pub resources_large: LargeResourceCaches,
    pub files: Cache<u32, Arc<GroupwareResources>, SwapEviction>,
    pub contacts: Cache<u32, Arc<GroupwareResources>, SwapEviction>,
    pub events: Cache<u32, Arc<GroupwareResources>, SwapEviction>,
    pub scheduling: Cache<u32, Arc<GroupwareResources>, SwapEviction>,
    pub metadata_viewers: MetadataViewerCache,
    #[cfg(feature = "exchange")]
    pub exchange: Cache<u32, Arc<ExchangeAccountCache>>,

    pub emails: Cache<EmailAddress, EmailCache>,
    pub emails_negative: CacheWithTtl<EmailAddress, ()>,
    pub domain_names: Cache<CompactString, u32>,
    pub domain_names_negative: CacheWithTtl<CompactString, ()>,

    pub domains: Cache<u32, Arc<DomainCache>>,
    pub accounts: Cache<u32, Arc<AccountCache>>,
    pub roles: Cache<u32, Arc<RoleCache>>,
    pub lists: Cache<u32, Arc<MailingListCache>>,

    pub dkim_signers: Cache<u32, Arc<DkimSigners>>,
    pub external_public_keys: CacheWithTtl<KeyCacheKey, Option<Arc<KeyEntry>>>,

    pub dns_txt: CacheWithTtl<Box<str>, TxtRecord>,
    pub dns_mx: CacheWithTtl<Box<str>, Result<RecordSet<Mx>, Negative>>,
    pub dns_ptr: CacheWithTtl<IpAddr, Result<RecordSet<Box<str>>, Negative>>,
    pub dns_ipv4: CacheWithTtl<Box<str>, Result<RecordSet<Ipv4Addr>, Negative>>,
    pub dns_ipv6: CacheWithTtl<Box<str>, Result<RecordSet<Ipv6Addr>, Negative>>,
    pub dns_tlsa: CacheWithTtl<Box<str>, Option<Arc<Tlsa>>>,
    pub dns_mta_sts: CacheWithTtl<Box<str>, MtaStsEntry>,
    pub spam_lookup: CacheWithTtl<Box<str>, SpamLookup>,

    pub directory_recipients: CacheWithTtl<Box<str>, ()>,
    pub directory_recipients_ttl: Duration,

    pub negative_cache_ttl: Duration,
}

#[derive(Debug, Clone)]
pub struct MessageStoreCache {
    pub emails: Arc<MessagesCache>,
    pub mailboxes: Arc<MailboxesCache>,
    pub update_lock: Arc<MessageUpdateLock>,
    pub refresh: Arc<RefreshState>,
    pub last_change_id: u64,
    pub size: u64,
    pub verification: Verification,
}

#[derive(Debug, Default)]
pub struct RefreshState {
    pub deltas: Box<[ItemDelta]>,
    pub uid_next: UidNextMemo,
    pub mailbox_rows: Arc<MailboxRowsMemo>,
}

#[derive(Debug, Clone)]
pub struct ItemDelta {
    pub from_change_id: u64,
    pub to_change_id: u64,
    pub document_ids: Arc<[u32]>,
}

#[derive(Debug, Default)]
pub struct UidNextMemo {
    values: Mutex<Vec<(u32, Arc<OnceCell<u32>>)>>,
}

#[repr(C)]
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]
pub struct MailboxRow {
    pub uid: u32,
    pub id: u32,
}

#[derive(Debug, Default)]
pub struct MailboxRowsMemo {
    entries: Mutex<Vec<SharedMailboxRows>>,
}

#[derive(Debug)]
struct SharedMailboxRows {
    mailbox_id: u32,
    emails: Weak<MessagesCache>,
    rows: Arc<Vec<MailboxRow>>,
}

#[derive(Debug, Clone)]
pub struct MailboxesCache {
    pub change_id: u64,
    pub index: AHashMap<u32, u32>,
    pub items: Box<[MailboxCache]>,
    pub size: u64,
}

pub const CACHE_CHUNK: usize = 16384;

pub const MAX_RECEIVED_AT: u64 = u32::MAX as u64;

#[derive(Debug, Clone)]
pub struct ColBlock {
    pub(crate) document_ids: Arc<[u32]>,
    pub(crate) change_ids: Arc<[u64]>,
    pub(crate) received_at: Arc<[u32]>,
    pub(crate) sent_at: Arc<[i32]>,
    pub(crate) sizes: Arc<[u32]>,
    pub(crate) keywords: Arc<[u32]>,
    pub(crate) thread_ids: Arc<[u32]>,
    pub(crate) thread_range: ThreadRange,
    pub(crate) mb_offsets: Arc<[u32]>,
    pub(crate) mb_arena: Arc<[MessageUid]>,
}

#[derive(Debug, Clone)]
pub struct MessagesCache {
    pub change_id: u64,
    pub(crate) blocks: Vec<Arc<ColBlock>>,
    pub(crate) starts: Vec<u32>,
    pub(crate) index: IdIndex,
    pub(crate) keywords: Arc<[CustomKeywords]>,
    pub(crate) len: usize,
    pub size: u64,
}

#[derive(Debug, Clone)]
pub struct CustomKeywords {
    pub names: Box<[CompactString]>,
    pub document_id: u32,
}

#[derive(Debug, Clone)]
pub struct MessageCache {
    pub(crate) document_id: u32,
    pub(crate) mailboxes: TinyVec<[MessageUid; 2]>,
    pub(crate) keywords: u32,
    pub(crate) thread_id: u32,
    pub(crate) change_id: u64,
    pub(crate) size: u32,
    pub(crate) received_at: u64,
    pub(crate) sent_at: i32,
}

#[derive(Debug, Default, Clone, Copy, PartialEq, Eq)]
#[repr(C)]
pub struct MessageUid {
    pub mailbox_id: u32,
    pub uid: u32,
}

#[derive(Debug, Clone)]
pub struct MailboxCache {
    pub document_id: u32,
    pub name: Arc<str>,
    pub path: Arc<str>,
    pub role: SpecialUse,
    pub parent_id: u32,
    pub sort_order: u32,
    pub subscribers: TinyVec<[u32; 4]>,
    pub uid_validity: u32,
    pub acls: TinyVec<[AclGrant; 2]>,
    pub metadata_kinds: MetadataKinds,
}

const _: () = assert!(size_of::<MailboxCache>() <= 136);

#[derive(Debug, Clone)]
pub struct HttpAuthCache {
    pub account_id: u32,
    pub expires: u32,
    pub credential_id: Option<u32>,
    pub revision: u64,
    pub token_scope: Option<TokenScope>,
}

const _: () = assert!(size_of::<HttpAuthCache>() <= 40);

pub struct Ipc {
    pub push_tx: mpsc::Sender<PushEvent>,
    pub push_subscribers: Arc<PushSubscribers>,
    pub task_tx: ipc::TaskQueueNotify,
    pub index_tx: Arc<Notify>,
    pub queue_tx: mpsc::Sender<QueueEvent>,
    pub report_tx: mpsc::Sender<ReportingEvent>,
    pub broadcast_tx: Option<mpsc::Sender<BroadcastEvent>>,
    pub train_task_controller: Arc<TrainTaskController>,
}

impl Ipc {
    pub fn index_queue_notify(&self) -> ipc::IndexQueueNotify {
        ipc::IndexQueueNotify::new(self.index_tx.clone(), self.broadcast_tx.clone())
    }
}

pub struct TlsConnectors {
    pub pki_verify: TlsConnector,
    pub dummy_verify: TlsConnector,
    pub dane_verify: TlsConnector,
}

pub struct NameWrapper(pub String);

#[derive(Debug)]
pub struct UpdateLock {
    pub semaphore: Semaphore,
    pub revision: AtomicU64,
    pub epoch: AtomicU64,
}

#[derive(Debug, Default)]
pub struct MessageUpdateLock {
    is_updating: AtomicBool,
    released: Notify,
    epoch: AtomicU64,
}

#[derive(Debug, Clone, Copy, Default)]
pub struct Verification {
    verified_at: u64,
    epoch: u64,
}

pub const DAV_CHUNK: usize = 4096;
pub const NO_ID: u32 = u32::MAX;

#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub struct ArenaRef {
    pub off: u32,
    pub len: u32,
}

impl ArenaRef {
    #[inline(always)]
    pub fn range(&self) -> std::ops::Range<usize> {
        self.off as usize..(self.off as usize + self.len as usize)
    }

    #[inline(always)]
    pub fn is_empty(&self) -> bool {
        self.len == 0
    }
}

#[derive(Debug, Clone)]
pub struct GroupwareResources {
    pub base_path: String,
    pub paths: Arc<PathIndex>,
    pub resources: ResourceStore,
    pub item_change_id: u64,
    pub container_change_id: u64,
    pub highest_change_id: u64,
    pub size: u64,
    pub update_lock: Arc<UpdateLock>,
    pub verification: Verification,
}

#[derive(Debug, Clone, Default)]
pub struct ResourceStore {
    pub chunks: Vec<Arc<ResourceChunk>>,
    pub containers_end: usize,
    pub total: usize,
    pub unified_id_space: bool,
}

#[derive(Debug, Default)]
pub struct ResourceChunk {
    pub records: Box<[GroupwareResource]>,
    pub bytes: Box<[u8]>,
    pub names: Box<[CachedName]>,
    pub acls: Box<[AclGrant]>,
    pub prefs: Box<[TinyCalendarPreferences]>,
    pub principals: Box<[u32]>,
    pub uid_index: OnceLock<Box<[u64]>>,
    pub min_id: u32,
    pub max_id: u32,
}

#[derive(Debug, Clone, Default)]
pub struct PathIndex {
    pub chunks: Vec<Arc<PathChunk>>,
    pub total: usize,
}

#[derive(Debug, Default)]
pub struct PathChunk {
    pub paths: Box<[DavPath]>,
    pub bytes: Box<[u8]>,
}

#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub struct CachedName {
    pub name: ArenaRef,
    pub parent_id: u32,
}

#[derive(Debug, Clone, Copy, Default)]
pub struct DavPath {
    pub path: ArenaRef,
    pub parent_id: u32,
    pub hierarchy_seq: u32,
    pub document_id: u32,
}

#[derive(Debug, Clone, Copy)]
pub struct GroupwareResource {
    pub document_id: u32,
    pub data: GroupwareResourceMetadata,
}

#[derive(Debug, Clone, Copy)]
pub struct GroupwareResourceRef<'x> {
    pub chunk: &'x ResourceChunk,
    pub resource: &'x GroupwareResource,
}

#[derive(Debug, Clone, Copy)]
pub struct DavResourcePath<'x> {
    pub path: &'x DavPath,
    pub path_chunk: &'x PathChunk,
    pub resource: GroupwareResourceRef<'x>,
}

#[derive(Debug, Clone, Copy)]
pub enum GroupwareResourceMetadata {
    File {
        name: ArenaRef,
        size: u32,
        parent_id: u32,
        acls: ArenaRef,
        etag: u32,
        modified: i64,
        created_delta: i32,
        flags: FileFlags,
    },
    Calendar {
        name: ArenaRef,
        acls: ArenaRef,
        preferences: ArenaRef,
        etag: u32,
        metadata: MetadataKinds,
        components: CalendarComponents,
    },
    CalendarEvent {
        names: ArenaRef,
        start: i64,
        duration: u32,
        created_at: i64,
        modified_at: i32,
        uid: ArenaRef,
        etag: u32,
        flags: u16,
    },
    CalendarEventNotification {
        names: ArenaRef,
        created_at: i64,
        event_id: u32,
        etag: u32,
        changed_by: u32,
        principals: ArenaRef,
        calendar_ids_len: u16,
        flags: u16,
    },
    AddressBook {
        name: ArenaRef,
        acls: ArenaRef,
        etag: u32,
        metadata: MetadataKinds,
    },
    ContactCard {
        names: ArenaRef,
        created_at: i64,
        modified_at: i32,
        uid: ArenaRef,
        etag: u32,
        flags: u16,
    },
}

#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
#[repr(u8)]
pub enum CalendarComponents {
    #[default]
    Other,
    Any,
    Events,
    Tasks,
    EventsAndTasks,
}

#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub struct FileFlags(pub u32);

#[derive(Debug, Clone, Copy, Default)]
pub struct TinyCalendarPreferences {
    pub account_id: u32,
    pub tz: Tz,
    pub flags: u16,
}

#[derive(
    rkyv::Archive, rkyv::Deserialize, rkyv::Serialize, Debug, Default, Clone, PartialEq, Eq,
)]
#[rkyv(derive(Debug))]
pub struct DavName {
    pub name: String,
    pub parent_id: u32,
}

#[derive(Clone)]
pub struct Core {
    pub storage: Storage,
    pub sieve: Scripting,
    pub network: Network,
    pub oauth: OAuthConfig,
    pub email: EmailConfig,
    pub jmap: JmapConfig,
    pub imap: ImapConfig,
    pub smtp: SmtpConfig,
    pub spam: SpamFilterConfig,
    pub groupware: GroupwareConfig,
    #[cfg(feature = "exchange")]
    pub exchange: ExchangeConfig,
    pub metadata: MetadataConfig,
    pub metrics: Metrics,
    pub blob: BlobConfig,

}

pub trait BuildServer {
    fn build_server(&self) -> Server;
}

impl BuildServer for Arc<Inner> {
    fn build_server(&self) -> Server {
        Server {
            inner: self.clone(),
            core: self.shared_core.load_full(),
        }
    }
}

pub trait IntoString: Sized {
    fn into_string(self) -> String;
}

impl IntoString for Vec<u8> {
    fn into_string(self) -> String {
        String::from_utf8(self)
            .unwrap_or_else(|err| String::from_utf8_lossy(err.as_bytes()).into_owned())
    }
}

#[derive(Debug, Clone, Eq)]
pub struct ThrottleKey {
    pub hash: [u8; 32],
}

impl MessageUid {
    pub fn new(mailbox_id: u32, uid: u32) -> Self {
        MessageUid { mailbox_id, uid }
    }

    pub fn new_unassigned(mailbox_id: u32) -> Self {
        MessageUid { mailbox_id, uid: 0 }
    }
}

pub const DEFAULT_LOGO_BASE64: &str = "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\r\n\
CCH8+X9NunW3pgJ4VgAAAABJRU5ErkJggg==";
