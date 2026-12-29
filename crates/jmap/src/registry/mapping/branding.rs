/*
 * SPDX-FileCopyrightText: 2020 Stalwart Labs <hello@stalw.art>
 *
 * SPDX-License-Identifier: AGPL-3.0-only OR LicenseRef-SEL
 */

use crate::{
    api::set::SetFailure,
    registry::{
        mapping::ObjectResponse,
        prepare::{PrepareContext, PrepareObject, PrepareResult},
    },
};
use common::{Server, brand::BrandLevel};
use jmap_proto::error::set::{InvalidProperty, SetError};
use registry::schema::{
    prelude::Property,
    structs::{Brand, Branding, PublicLink},
};

pub(crate) struct BrandTarget {
    pub parent: Option<Property>,
}


trait LinkProblem {
    fn problem(&self) -> Option<&'static str>;
}


impl PrepareObject for Branding {
    async fn prepare(&mut self, old: Option<&Self>, cx: &mut PrepareContext<'_>) -> PrepareResult {
        BrandTarget {
            parent: None,
        }
        .check(
            cx.server,
            &BrandLevel::global(self.clone()).brand,
            old.map(|old| BrandLevel::global(old.clone()).brand)
                .as_ref(),
        )
        .await?;
        Ok(ObjectResponse::default())
    }
}


impl BrandTarget {
    pub async fn check(
        &self,
        server: &Server,
        brand: &Brand,
        old: Option<&Brand>,
    ) -> Result<(), SetFailure<Property>> {
        #[cfg(not(feature = "enterprise"))]
        let _ = server;

        if old.is_none_or(|old| old.links != brand.links)
            && let Some(err) = brand.links.iter().find_map(PublicLink::problem)
        {
            return Err(self.invalid(Property::Links).with_description(err).into());
        }

        Ok(())
    }

    fn invalid(&self, property: Property) -> SetError<Property> {
        SetError::invalid_properties().with_property(self.property(property))
    }

    fn property(&self, property: Property) -> InvalidProperty<Property> {
        match self.parent {
            Some(parent) => InvalidProperty::from((parent, property)),
            None => InvalidProperty::from(property),
        }
    }
}

impl LinkProblem for PublicLink {
    fn problem(&self) -> Option<&'static str> {
        let has_target = |url: &Option<String>, text: &Option<String>| {
            url.as_deref().is_some_and(|url| !url.trim().is_empty())
                || text.as_deref().is_some_and(|text| !text.trim().is_empty())
        };
        if !has_target(&self.url, &self.text)
            && !self
                .translations
                .values()
                .any(|translation| has_target(&translation.url, &translation.text))
        {
            return Some("Links must have an address or a text");
        }
        self.url
            .iter()
            .chain(self.translations.values().filter_map(|t| t.url.as_ref()))
            .any(|url| !is_valid_link_url(url))
            .then_some("Link addresses must use https, http or mailto")
    }
}

fn is_valid_link_url(url: &str) -> bool {
    url.trim().is_empty()
        || (url.split_once(':').is_some_and(|(scheme, rest)| {
            hashify::set_ignore_case!(scheme.as_bytes(), "https", "http", "mailto")
                && !rest.is_empty()
        }) && !url
            .bytes()
            .any(|byte| byte.is_ascii_control() || byte == b' '))
}


#[cfg(all(test, stalwart_tests))]
#[rustfmt::skip]
#[path = "../../../../../../stalwart-tests/unit/jmap/src/registry/mapping/branding/tests.rs"]
mod tests;
