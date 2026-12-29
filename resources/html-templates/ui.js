(function () {
    'use strict';

    var KEY = 'stalwart-ui';
    var root = document.documentElement;
    var LOAD_FAILED = 'This page could not be loaded. Please reload.';
    var strings = {};
    root.classList.add('l10n-pending');
    var media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

    var LOGO = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 511 151" role="img" aria-label="Pulse-Eight"><image width="511" height="151" href="data:image/png;base64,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"/></svg>';

    function readStore() {
        try {
            var stored = JSON.parse(window.localStorage.getItem(KEY));
            return stored && typeof stored === 'object' ? stored : null;
        } catch (e) {
            return null;
        }
    }

    function storedTheme() {
        var stored = readStore();
        var theme = stored && stored.state && stored.state.theme;
        return theme === 'dark' || theme === 'light' ? theme : null;
    }

    function applyTheme(theme) {
        root.classList.toggle('dark', theme === 'dark');
        root.classList.toggle('light', theme === 'light');
    }

    function currentTheme() {
        if (root.classList.contains('dark')) return 'dark';
        if (root.classList.contains('light')) return 'light';
        return media && media.matches ? 'dark' : 'light';
    }

    function setTheme(theme) {
        applyTheme(theme);
        writeStore(function (state) { state.theme = theme; });
    }

    function uiText(key) {
        var value = strings[key];
        return typeof value === 'string' ? value : key;
    }

    function labelToggle(button) {
        button.setAttribute('aria-label', uiText(currentTheme() === 'dark' ? 'common_theme_light' : 'common_theme_dark'));
    }

    function setStrings(table) {
        strings = table;
        var toggle = $('theme-toggle');
        if (toggle) labelToggle(toggle);
        root.classList.remove('l10n-pending');
    }

    applyTheme(storedTheme());

    var LOCALES = ['en-US', 'es-ES', 'fr-FR', 'de-DE', 'it-IT', 'pt-PT', 'nl-NL', 'da-DK', 'ca-ES', 'el-GR',
        'sv-SE', 'pl-PL', 'pt-BR', 'ru-RU', 'uk-UA', 'bg-BG', 'cs-CZ', 'sk-SK', 'sl-SI', 'hr-HR', 'lt-LT',
        'hu-HU', 'ro-RO', 'fi-FI', 'nb-NO', 'tr-TR', 'zh-CN', 'zh-TW', 'ja-JP', 'ko-KR', 'th-TH', 'vi-VN',
        'id-ID', 'hi-IN', 'ar-SA', 'he-IL', 'fa-IR'];
    var RTL = ['ar', 'he', 'fa'];
    var assetBase = (function () {
        var script = document.currentScript;
        var match = script && /^(.*)\/ui-[0-9a-f]{12}\.js(?:$|\?)/.exec(script.src);
        return match ? match[1] : null;
    })();
    var packHash = root.getAttribute('data-l10n');

    function matchLocale(tag) {
        if (typeof tag !== 'string' || !tag) return null;
        var lower = tag.toLowerCase().replace('_', '-');
        var i;
        for (i = 0; i < LOCALES.length; i++) if (LOCALES[i].toLowerCase() === lower) return LOCALES[i];
        var parts = lower.split('-');
        if (parts[0] === 'zh') return /-(hant|tw|hk|mo)\b/.test(lower) ? 'zh-TW' : 'zh-CN';
        if (parts[0] === 'no' || parts[0] === 'nn') return 'nb-NO';
        for (i = 0; i < LOCALES.length; i++) if (LOCALES[i].split('-')[0].toLowerCase() === parts[0]) return LOCALES[i];
        return null;
    }

    function preferredLocale(preferred) {
        var stored = readStore();
        var candidates = preferred.concat([stored && stored.state && stored.state.lang], navigator.languages || [navigator.language]);
        for (var i = 0; i < candidates.length; i++) {
            var found = matchLocale(candidates[i]);
            if (found) return found;
        }
        return 'en-US';
    }

    function setDocumentLocale(tag) {
        root.lang = tag;
        root.dir = RTL.indexOf(tag.split('-')[0]) !== -1 ? 'rtl' : 'ltr';
    }

    var REGIONAL = ['pt', 'zh'];

    var languageNames = {};
    function languageName(tag) {
        var cached = languageNames[tag];
        if (cached) return cached;
        var language = tag.split('-')[0];
        try {
            cached = new Intl.DisplayNames([tag], { type: 'language' }).of(REGIONAL.indexOf(language) !== -1 ? tag : language);
        } catch (e) {
            cached = tag;
        }
        return (languageNames[tag] = cached);
    }

    function fetchPack(tag) {
        if (assetBase === null || !packHash) return Promise.reject(new Error('language pack location unknown'));
        return fetch(assetBase + '/ui-l10n-' + packHash + '-' + tag + '.json', { credentials: 'omit' })
            .then(function (res) {
                if (!res.ok) throw new Error('http ' + res.status);
                return res.json();
            })
            .then(function (table) {
                if (!table || typeof table !== 'object') throw new Error('malformed language pack');
                return table;
            });
    }

    function loadStrings(tag) {
        return fetchPack(tag).then(function (table) {
            return { tag: tag, table: table };
        }, function (err) {
            console.log('Language pack ' + tag + ' failed to load:', err);
            if (tag === 'en-US') throw err;
            return fetchPack('en-US').then(function (table) { return { tag: 'en-US', table: table }; });
        });
    }

    function showLoadFailure(err) {
        console.log('Language packs failed to load:', err);
        var show = function () {
            var message = document.createElement('p');
            message.className = 'load-failed';
            message.setAttribute('role', 'alert');
            message.textContent = LOAD_FAILED;
            while (document.body.firstChild) document.body.removeChild(document.body.firstChild);
            document.body.appendChild(message);
            root.classList.remove('l10n-pending');
        };
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show); else show();
    }

    var initialStrings = (function () {
        var params = new URLSearchParams(window.location.search);
        return loadStrings(preferredLocale([params.get('lang')].concat((params.get('ui_locales') || '').split(' '))));
    })();
    initialStrings.catch(showLoadFailure);

    var $ = function (id) { return document.getElementById(id); };

    function setText(el, text) { if (el) el.textContent = text == null ? '' : String(text); }
    function show(el) { if (el) el.hidden = false; }
    function hide(el) { if (el) el.hidden = true; }
    function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }

    var HEX = /^#[0-9a-fA-F]{6}$/;
    var SAFE_LINK = /^(https?:|mailto:)/i;
    var SYSTEM_FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
    var FONTS = {
        system: SYSTEM_FONT,
        inter: "'Inter Variable', 'Inter', " + SYSTEM_FONT,
        plusJakartaSans: "'Plus Jakarta Sans Variable', 'Plus Jakarta Sans', " + SYSTEM_FONT
    };
    var CORNERS = {
        rounded: ['0.75rem', '0.75rem'],
        sharp: ['0.25rem', '0.25rem'],
        pill: ['0.75rem', '9999px']
    };
    var PALETTE = [
        ['primary', '--primary'], ['primaryHover', '--primary-hover'], ['primaryText', '--primary-foreground'],
        ['ink', '--brand-text'], ['ink', '--ring'], ['ink', '--highlight-foreground'],
        ['tint', '--highlight'], ['tintStrong', '--highlight-strong']
    ];
    var brandName = '';

    function writeStore(update) {
        var stored = readStore() || { state: {}, version: 0 };
        if (!stored.state || typeof stored.state !== 'object') stored.state = {};
        update(stored.state);
        try {
            window.localStorage.setItem(KEY, JSON.stringify(stored));
        } catch (e) {
            return;
        }
    }

    function withBrand(title) {
        return brandName && title ? title + ' - ' + brandName : (title || brandName);
    }

    function paletteVars(palette) {
        if (!palette || typeof palette !== 'object') return '';
        var css = '';
        PALETTE.forEach(function (entry) {
            var value = palette[entry[0]];
            if (HEX.test(value)) css += entry[1] + ':' + value + ';';
        });
        if (HEX.test(palette.primary)) {
            var n = parseInt(palette.primary.slice(1), 16);
            css += '--shadow-primary:0 8px 20px -12px rgb(' + (n >> 16) + ' ' + ((n >> 8) & 255) + ' ' + (n & 255) + ' / 0.8);';
        }
        return css;
    }

    var brandStyle = null;

    function applyBrandStyle(style) {
        if (!style || typeof style !== 'object') style = {};
        var light = paletteVars(style.light);
        var dark = paletteVars(style.dark);
        var font = FONTS[style.font];
        var corners = CORNERS[style.corners];
        if (font) light += '--font-sans:' + font + ';--font-display:' + font + ';';
        if (corners) light += '--radius:' + corners[0] + ';--control-radius:' + corners[1] + ';';
        var css = light ? ':root{' + light + '}' : '';
        if (dark) css += '@media (prefers-color-scheme: dark){:root:not(.light){' + dark + '}}:root.dark{' + dark + '}';
        if (css || brandStyle) {
            if (!brandStyle) brandStyle = document.head.appendChild(document.createElement('style'));
            brandStyle.textContent = css;
        }
        if (!storedTheme() && (style.colorScheme === 'light' || style.colorScheme === 'dark')) {
            applyTheme(style.colorScheme);
            var button = $('theme-toggle');
            if (button) labelToggle(button);
        }
    }

    function brandImage(base, path) {
        return typeof path === 'string' && path.indexOf('/branding/image/') === 0 ? base + path : null;
    }

    function renderBrandMark(wrap) {
        clear(wrap);
        if (brandName) {
            var name = document.createElement('span');
            name.className = 'brand-name';
            setText(name, brandName);
            wrap.appendChild(name);
        } else {
            wrap.innerHTML = LOGO;
        }
    }

    function renderBrandLogo(wrap, brand, base) {
        var light = brandImage(base, brand.logo);
        var dark = brandImage(base, brand.logoDark);
        if (!light && !dark) { renderBrandMark(wrap); return; }
        var sources = light && dark && light !== dark
            ? [[light, 'logo-light'], [dark, 'logo-dark']]
            : [[light || dark, '']];
        var pending = sources.length;
        var images = sources.map(function (source) {
            var img = new Image();
            img.alt = brandName || uiText('common_logo');
            if (source[1]) img.className = source[1];
            img.onload = function () {
                if (--pending === 0) {
                    clear(wrap);
                    images.forEach(function (image) { wrap.appendChild(image); });
                }
            };
            img.onerror = function () { pending = -1; renderBrandMark(wrap); };
            img.src = source[0];
            return img;
        });
    }

    function applyFavicon(brand, base) {
        var icon = brandImage(base, brand.icon) || brandImage(base, brand.logo);
        if (!icon) return;
        var link = document.querySelector('link[rel="icon"]');
        if (!link) {
            link = document.createElement('link');
            link.rel = 'icon';
            document.head.appendChild(link);
        }
        link.href = icon;
    }

    function renderBrandFooter(brand) {
        var previous = document.querySelector('.brand-footer');
        if (previous) previous.remove();
        var footer = document.createElement('footer');
        footer.className = 'brand-footer';
        if (typeof brand.footerText === 'string' && brand.footerText) {
            var text = document.createElement('p');
            setText(text, brand.footerText);
            footer.appendChild(text);
        }
        var links = Array.isArray(brand.links) ? brand.links.filter(function (link) {
            return link && typeof link.url === 'string' && SAFE_LINK.test(link.url);
        }) : [];
        if (links.length) {
            var nav = document.createElement('nav');
            links.forEach(function (link) {
                var a = document.createElement('a');
                a.href = link.url;
                a.target = '_blank';
                a.rel = 'noopener noreferrer';
                setText(a, linkLabel(link));
                nav.appendChild(a);
            });
            footer.appendChild(nav);
        }
        if (!brand.hidePoweredBy) {
            var powered = document.createElement('a');
            powered.className = 'powered-by';
            powered.href = 'https://www.pulse-eight.com';
            powered.target = '_blank';
            powered.rel = 'noopener noreferrer';
            renderPoweredBy(powered, uiText('brand_powered_by'));
            footer.appendChild(powered);
        }
        if (footer.firstChild) document.body.appendChild(footer);
    }

    function linkLabel(link) {
        return typeof link.label === 'string' && link.label ? link.label : uiText('brand_link_' + link.kind);
    }

    function renderPoweredBy(link, label) {
        var name = 'Stalwart';
        var at = label.indexOf(name);
        if (at < 0) {
            setText(link, label);
            return;
        }
        var before = label.slice(0, at).trim();
        var after = label.slice(at + name.length).trim();
        if (before) link.appendChild(document.createTextNode(before));
        var mark = document.createElement('span');
        mark.className = 'powered-mark';
        mark.innerHTML = LOGO;
        link.appendChild(mark);
        if (after) link.appendChild(document.createTextNode(after));
    }

    function textHash(text) {
        var hash = 5381;
        for (var i = 0; i < text.length; i++) hash = ((hash << 5) + hash + text.charCodeAt(i)) | 0;
        return (hash >>> 0).toString(36);
    }

    var dropCookieNotice = function () { };

    function renderCookieNotice(text) {
        dropCookieNotice();
        if (typeof text !== 'string' || !text) return;
        var key = textHash(text);
        var stored = readStore();
        if (stored && stored.state && stored.state.cookieNotice === key) return;
        var box = document.createElement('div');
        box.className = 'cookie-notice';
        box.setAttribute('role', 'region');
        var message = document.createElement('p');
        setText(message, text);
        var close = document.createElement('button');
        close.type = 'button';
        close.className = 'cookie-close';
        close.setAttribute('aria-label', uiText('common_close'));
        close.textContent = '×';
        var reserve = function () {
            document.body.style.paddingBottom = 'calc(' + box.offsetHeight + 'px + 2.5rem)';
        };
        dropCookieNotice = function () {
            window.removeEventListener('resize', reserve);
            document.body.style.paddingBottom = '';
            box.remove();
            dropCookieNotice = function () { };
        };
        close.addEventListener('click', function () {
            writeStore(function (state) { state.cookieNotice = key; });
            dropCookieNotice();
        });
        box.appendChild(message);
        box.appendChild(close);
        document.body.appendChild(box);
        reserve();
        window.addEventListener('resize', reserve);
    }

    var reloadBrand = function () { };

    function loadBrand(wrap, query, base) {
        reloadBrand = function () { loadBrand(wrap, query, base); };
        fetch('/branding?lang=' + encodeURIComponent(root.lang) + query, { method: 'GET', credentials: 'omit' })
            .then(function (res) { return res.ok ? res.json() : null; })
            .catch(function () { return null; })
            .then(function (brand) {
                if (!brand || typeof brand !== 'object') { wrap.innerHTML = LOGO; return; }
                if (typeof brand.displayName === 'string') brandName = brand.displayName;
                if (brandName) document.title = withBrand(document.title);
                applyBrandStyle(brand.style);
                renderBrandLogo(wrap, brand, base);
                applyFavicon(brand, base);
                renderBrandFooter(brand);
                renderCookieNotice(brand.cookieNotice);
            });
    }

    function lt(key, vars) {
        var value = uiText(key);
        return vars ? value.replace(/\{(\w+)\}/g, function (all, name) {
            return Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : all;
        }) : value;
    }

    function translateLabels() {
        var labels = document.querySelectorAll('[data-t]');
        for (var l = 0; l < labels.length; l++) labels[l].textContent = uiText(labels[l].getAttribute('data-t'));
    }

    function setupLangPicker(onChange) {
        var select = $('lang-select');
        LOCALES.forEach(function (tag) {
            var option = document.createElement('option');
            option.value = tag;
            option.textContent = languageName(tag);
            select.appendChild(option);
        });
        select.value = root.lang;
        select.setAttribute('aria-label', lt('common_language'));
        select.addEventListener('change', function () {
            var tag = select.value;
            writeStore(function (state) { state.lang = tag; });
            onChange(tag);
        });
        show($('lang-picker'));
    }

    function urlWithLang(tag) {
        var next = new URL(window.location.href);
        next.searchParams.set('lang', tag);
        return next.href;
    }

    var langRequest = 0;

    function switchLangInPlace(tag, render) {
        var select = $('lang-select');
        var request = ++langRequest;
        loadStrings(tag).then(function (pack) {
            if (request !== langRequest) return;
            setDocumentLocale(pack.tag);
            setStrings(pack.table);
            translateLabels();
            select.value = pack.tag;
            select.setAttribute('aria-label', lt('common_language'));
            window.history.replaceState(window.history.state, '', urlWithLang(pack.tag));
            render(pack.tag);
            reloadBrand();
        }, function (err) {
            if (request !== langRequest) return;
            console.log('Language switch failed:', err);
            select.value = root.lang;
        });
    }

    function signedOutPage() {
        var render = function () { document.title = lt('signed_out_title'); };
        translateLabels();
        render();
        setupLangPicker(function (tag) { switchLangInPlace(tag, render); });
        loadBrand($('logo-wrap'), '', '');
    }

    function loginPage() {

            var alertKey = null;

            function showError(key) {
                alertKey = key;
                setText($('alert-msg'), lt(key));
                show($('alert'));
            }

            function clearAlert() {
                alertKey = null;
                hide($('alert'));
            }

            var url = new URL(window.location.href);
            var params = url.searchParams;
            var isDevice = /\/device(\/|$)/.test(url.pathname);
            var query = url.search.charAt(0) === '?' ? url.search.slice(1) : url.search;
            var loginHint = (params.get('login_hint') || '').trim();
            if (loginHint.length > 254 || !/^[^\s@]+(@[^\s@]+)?$/.test(loginHint)) loginHint = '';
            var clientInfo = null;
            var deviceCode = null;
            var stage = 'login';
            var inMfa = false;
            var lastCreds = null;
            var allowHandler = null;
            var denyHandler = null;
            var leaving = false;
            var posting = false;
            var view = null;
            var passkeySupported = !!(window.PublicKeyCredential && navigator.credentials && navigator.credentials.get);
            var passkeyAbort = null;
            var passkeyTimer = null;
            var passkeyRetries = 0;
            var passkeyBusy = false;
            var lastPasskey = null;
            var PASSKEY_RENEW_MS = 30000;
            var PASSKEY_RETRY_MS = 5000;
            var PASSKEY_MAX_RETRIES = 3;

            if (loginHint) $('username').value = loginHint;

            translateLabels();
            document.title = lt('common_sign_in');

            function reloadWithLang(tag) {
                leaving = true;
                window.location.replace(urlWithLang(tag));
            }

            setupLangPicker(function (tag) {
                if (!view) {
                    reloadWithLang(tag);
                    return;
                }
                switchLangInPlace(tag, function (loaded) {
                    if (!view) {
                        reloadWithLang(loaded);
                        return;
                    }
                    document.title = lt('common_sign_in');
                    view();
                    if (alertKey) showError(alertKey);
                });
            });

            var pagesStart = url.origin + '/book/_signin';
            var isPagesClient = params.get('client_id') === url.origin + '/book/oauth-client.json' && params.get('redirect_uri') === pagesStart;
            if (isPagesClient) {
                $('back-btn').addEventListener('click', function () {
                    navigate(pagesStart + '?error=access_denied&state=' + encodeURIComponent(params.get('state') || ''));
                });
                show($('back-btn'));
            }

            var BLOCKED_PROTOCOLS = ['javascript:', 'data:', 'vbscript:', 'file:', 'blob:', 'about:'];

            function isSafeLocation(location) {
                try {
                    return BLOCKED_PROTOCOLS.indexOf(new URL(location).protocol.toLowerCase()) === -1;
                } catch (e) {
                    return false;
                }
            }

            function navigate(location) {
                if (typeof location !== 'string' || !location) {
                    showFatal('login_failure');
                } else if (!isSafeLocation(location)) {
                    showFatal('login_redirect_blocked');
                } else {
                    leaving = true;
                    cancelAutofill();
                    window.location.assign(location);
                }
            }

            function showFatal(key) {
                stage = 'done';
                show($('lang-picker'));
                cancelAutofill();
                hide($('login-form'));
                hide($('consent'));
                hide($('app-tile'));
                view = function () {
                    setText($('title'), lt('login_unable'));
                    setText($('subtitle'), '');
                    showError(key);
                };
                view();
            }

            function hasAuthorizationParams() {
                var found = false;
                params.forEach(function (value, name) {
                    if (name !== 'lang' && name !== 'ui_locales') found = true;
                });
                return found;
            }

            function clientName(info) {
                if (isPagesClient) return lt('login_pages_client');
                return typeof info.name === 'string' ? info.name : '';
            }

            function invalidMessage(resp) {
                if (typeof resp.detail === 'string') console.log('Sign-in request rejected:', resp.detail);
                var key = typeof resp.reason === 'string' ? 'login_invalid_' + resp.reason : 'login_invalid_request';
                return typeof strings[key] === 'string' ? key : 'login_invalid_request';
            }

            function hashHue(seed) {
                var h = 0;
                for (var i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
                return h % 360;
            }

            function isSafeLogo(logo) {
                if (typeof logo !== 'string' || !logo) return false;
                if (logo.indexOf('data:image/') === 0) return true;
                try {
                    return new URL(logo, window.location.href).origin === window.location.origin;
                } catch (e) {
                    return false;
                }
            }

            function renderTile(tile, name, logo, seed) {
                clear(tile);
                tile.style.background = '';
                if (isSafeLogo(logo)) {
                    var img = new Image();
                    img.alt = '';
                    img.onerror = function () { renderTile(tile, name, null, seed); };
                    img.src = logo;
                    tile.appendChild(img);
                    return;
                }
                var letter = Array.from((name || '').trim())[0] || '?';
                tile.style.background = 'hsl(' + hashHue(seed || name || '') + ',45%,45%)';
                setText(tile, letter.toUpperCase());
            }

            function renderConsent(info, onAllow, onDeny) {
                cancelAutofill();
                hide($('login-form'));
                hide($('app-tile'));
                allowHandler = onAllow;
                denyHandler = onDeny;
                stage = 'consent';
                show($('lang-picker'));
                view = function () { renderConsentText(info); };
                view();
                show($('consent'));
                setTimeout(function () { $('allow-btn').focus(); }, 0);
            }

            function renderConsentText(info) {
                var name = clientName(info) || lt('login_unnamed_app');
                setText($('client-name'), name);
                if (info.verified) hide($('client-unverified')); else show($('client-unverified'));
                if (typeof info.clientHost === 'string' && info.clientHost) {
                    setText($('client-host'), info.clientHost);
                    show($('client-host'));
                } else {
                    hide($('client-host'));
                }
                renderTile($('client-tile'), name, info.verified ? info.logo : null,
                    info.clientHost || info.redirectHost || name);

                var list = $('client-scopes');
                clear(list);
                var scopes = (Array.isArray(info.scopes) ? info.scopes : []).filter(function (code) {
                    return typeof code === 'string' && /^[A-Za-z]+$/.test(code);
                }).map(function (code) { return lt('login_scope_' + code); });
                if (!scopes.length) scopes = [lt('login_scope_default')];
                scopes.forEach(function (label) {
                    var li = document.createElement('li');
                    setText(li, label);
                    list.appendChild(li);
                });

                if (typeof info.redirectHost === 'string' && info.redirectHost) {
                    setText($('client-redirect'), lt('login_redirect_note', { host: info.redirectHost }));
                    show($('client-redirect'));
                } else {
                    hide($('client-redirect'));
                }

                setText($('title'), isDevice ? lt('login_authorize_device') : lt('login_authorize_access'));
                setText($('subtitle'), isDevice
                    ? lt('login_device_request')
                    : lt('login_app_request'));
            }

            function showLoginForm() {
                stage = 'login';
                view = null;
                show($('lang-picker'));
                hide($('consent'));
                show($('field-username'));
                show($('field-password'));
                hide($('field-device-code'));
                hide($('field-otp'));
                setText($('submit-btn'), lt('common_sign_in'));
                var name = clientInfo ? clientName(clientInfo) : '';
                if (isPagesClient) {
                    setText($('title'), lt('login_sign_in_account'));
                    setText($('subtitle'), lt('login_subtitle'));
                } else if (clientInfo && !clientInfo.consentRequired && name) {
                    setText($('title'), lt('login_sign_in_to', { name: name }));
                    if (isSafeLogo(clientInfo.logo)) {
                        renderTile($('app-tile'), name, clientInfo.logo, name);
                        show($('app-tile'));
                    }
                    setText($('subtitle'), lt('login_subtitle'));
                } else {
                    setText($('title'), lt('common_sign_in'));
                    setText($('subtitle'), name
                        ? lt('login_subtitle_to', { name: name })
                        : lt('login_subtitle'));
                }
                show($('login-form'));
                if (passkeySupported) {
                    show($('passkey-btn'));
                    armAutofill();
                }
                focusFirst();
            }

            function focusFirst() {
                setTimeout(function () {
                    if (stage === 'code') { $('device-code').focus(); return; }
                    if (!$('username').value) { $('username').focus(); return; }
                    if (!$('password').value) { $('password').focus(); return; }
                }, 0);
            }

            function enterMfaMode() {
                inMfa = true;
                hide($('lang-picker'));
                cancelAutofill();
                hide($('field-username'));
                hide($('field-password'));
                hide($('passkey-btn'));
                show($('field-otp'));
                setText($('title'), lt('login_mfa_title'));
                setText($('subtitle'), lt('login_mfa_text'));
                clearAlert();
                setTimeout(function () { $('otp').focus(); }, 0);
            }

            function leaveMfaMode() {
                inMfa = false;
                $('otp').value = '';
                showLoginForm();
            }

            (function loadLoginBrand() {
                var query = '';
                if (loginHint) {
                    var at = loginHint.lastIndexOf('@');
                    if (at !== -1 && at < loginHint.length - 1) {
                        query = '&domain=' + encodeURIComponent(loginHint.slice(at + 1).toLowerCase());
                    }
                }
                loadBrand($('logo-wrap'), query, '');
            })();

            function getJson(target) {
                return fetch(target, {
                    method: 'GET',
                    credentials: 'same-origin',
                    cache: 'no-store',
                    headers: { 'Accept': 'application/json' }
                }).then(function (res) {
                    if (res.status !== 200) throw new Error('http ' + res.status);
                    return res.json();
                });
            }

            function postAuth(body) {
                return fetch('/api/auth', {
                    method: 'POST',
                    credentials: 'same-origin',
                    cache: 'no-store',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    },
                    body: JSON.stringify(body)
                }).then(function (res) {
                    if (res.status !== 200) {
                        return res.text().then(function (txt) {
                            console.log('Login endpoint returned HTTP', res.status, txt);
                            throw new Error('http ' + res.status);
                        });
                    }
                    return res.json();
                });
            }

            function postLogin(body) {
                if (posting || leaving) return Promise.resolve();
                posting = true;
                var btn = $('submit-btn');
                btn.disabled = true;
                return postAuth(body).then(function (json) {
                    handleResponse(json);
                }).catch(function (err) {
                    console.log('Login request failed:', err);
                    showError('login_failure');
                }).then(function () {
                    posting = false;
                    if (!leaving) btn.disabled = false;
                });
            }

            function showDone(title, text) {
                stage = 'done';
                show($('lang-picker'));
                cancelAutofill();
                hide($('login-form'));
                hide($('consent'));
                clearAlert();
                view = function () {
                    setText($('title'), lt(title));
                    setText($('subtitle'), lt(text));
                };
                view();
            }

            function handleResponse(resp) {
                if (!resp || typeof resp !== 'object' || typeof resp.type !== 'string') {
                    console.log('Malformed login response:', resp);
                    showError('login_failure');
                    return;
                }
                switch (resp.type) {
                    case 'authenticated':
                    case 'redirect':
                        navigate(resp.location);
                        return;
                    case 'invalid':
                        showFatal(invalidMessage(resp));
                        return;
                    case 'verified':
                        showDone('login_device_authorized', 'login_device_authorized_text');
                        return;
                    case 'denied':
                        showDone('login_access_denied', 'login_access_denied_text');
                        return;
                    case 'mfaRequired':
                        enterMfaMode();
                        return;
                    case 'consentRequired':
                        requestConsent(resp.token);
                        return;
                    case 'expired':
                        if (inMfa) leaveMfaMode();
                        showError('login_password_expired');
                        return;
                    case 'passkeyUnknown':
                        signalUnknownPasskey();
                        showError('login_passkey_unknown');
                        return;
                    case 'failure':
                        if (inMfa) leaveMfaMode();
                        if (lastPasskey) {
                            showError(isDevice
                                ? 'login_passkey_failed_device'
                                : 'login_passkey_failed_retry');
                            return;
                        }
                        showError(isDevice
                            ? 'login_invalid_device'
                            : 'login_invalid');
                        return;
                    default:
                        console.log('Unknown login response type:', resp);
                        showError('login_failure');
                }
            }

            function buildRequest(creds, otpValue) {
                var r;
                if (isDevice) {
                    r = {
                        type: 'authDevice',
                        accountName: creds.account_name,
                        accountSecret: creds.account_secret,
                        code: deviceCode,
                        consent: true
                    };
                } else {
                    r = {
                        type: 'authCode',
                        accountName: creds.account_name,
                        accountSecret: creds.account_secret,
                        query: query
                    };
                }
                if (otpValue) r.mfaToken = otpValue;
                return r;
            }

            function requestConsent(token) {
                if (typeof token !== 'string' || !token || !clientInfo) {
                    showFatal('login_failure');
                    return;
                }
                inMfa = false;
                lastCreds = null;
                $('password').value = '';
                $('otp').value = '';
                hide($('field-otp'));
                var decide = function (allow) {
                    postConsent({ type: 'authConsent', token: token, query: query, consent: allow });
                };
                renderConsent(clientInfo, function () { decide(true); }, function () { decide(false); });
            }

            function postConsent(body) {
                var allow = $('allow-btn');
                var deny = $('deny-btn');
                allow.disabled = true;
                deny.disabled = true;
                postLogin(body).then(function () {
                    if (leaving) return;
                    allow.disabled = false;
                    deny.disabled = false;
                });
            }

            function normalizeCode(value) {
                var code = (value || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
                return code.length === 8 ? code.slice(0, 4) + '-' + code.slice(4) : code;
            }

            function lookupDevice() {
                var code = normalizeCode($('device-code').value);
                if (!code) {
                    showError('login_device_code_missing');
                    return;
                }
                $('device-code').value = code;
                var btn = $('submit-btn');
                btn.disabled = true;
                getJson('/api/auth/client?user_code=' + encodeURIComponent(code)).then(function (info) {
                    if (!info || typeof info !== 'object' || typeof info.error === 'string') {
                        showError('login_device_code_invalid');
                        return;
                    }
                    deviceCode = code;
                    clientInfo = info;
                    renderConsent(info, function () {
                        showLoginForm();
                    }, function () {
                        postLogin({ type: 'authDevice', code: deviceCode, consent: false });
                    });
                }).catch(function (err) {
                    console.log('Device lookup failed:', err);
                    showError('login_failure');
                }).then(function () {
                    btn.disabled = false;
                });
            }

            function bytesToBase64Url(buffer) {
                var bytes = new Uint8Array(buffer);
                var binary = '';
                for (var i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
                return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
            }

            function base64UrlToBytes(value) {
                var base64 = value.replace(/-/g, '+').replace(/_/g, '/');
                while (base64.length % 4) base64 += '=';
                var binary = atob(base64);
                var bytes = new Uint8Array(binary.length);
                for (var i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
                return bytes;
            }

            function credentialToJson(credential) {
                if (typeof credential.toJSON === 'function') {
                    try { return credential.toJSON(); } catch (e) { }
                }
                var response = credential.response;
                return {
                    id: credential.id,
                    rawId: bytesToBase64Url(credential.rawId),
                    type: credential.type,
                    response: {
                        clientDataJSON: bytesToBase64Url(response.clientDataJSON),
                        authenticatorData: bytesToBase64Url(response.authenticatorData),
                        signature: bytesToBase64Url(response.signature),
                        userHandle: response.userHandle ? bytesToBase64Url(response.userHandle) : null
                    }
                };
            }

            function isPasskeyCancel(err) {
                return !!err && (err.name === 'NotAllowedError' || err.name === 'AbortError');
            }

            function fetchPasskeyOptions() {
                return postAuth({ type: 'passkeyOptions' }).then(function (options) {
                    if (!options || options.type !== 'passkeyOptions' || typeof options.challenge !== 'string') {
                        throw new Error('passkey options unavailable');
                    }
                    return options;
                });
            }

            function getPasskey(options, mediation, signal) {
                var request = {
                    publicKey: {
                        challenge: base64UrlToBytes(options.challenge),
                        rpId: options.rpId,
                        timeout: options.timeout,
                        userVerification: 'required',
                        allowCredentials: []
                    }
                };
                if (mediation) request.mediation = mediation;
                if (signal) request.signal = signal;
                return navigator.credentials.get(request).then(function (credential) {
                    if (!credential) throw new Error('no credential returned');
                    return { credential: credential, rpId: options.rpId };
                });
            }

            function submitPasskey(result) {
                var credential = credentialToJson(result.credential);
                lastPasskey = { rpId: result.rpId, id: result.credential.id };
                return postLogin(isDevice
                    ? { type: 'authDevicePasskey', credential: credential, code: deviceCode, consent: true }
                    : { type: 'authCodePasskey', credential: credential, query: query });
            }

            function signalUnknownPasskey() {
                if (lastPasskey && window.PublicKeyCredential && typeof PublicKeyCredential.signalUnknownCredential === 'function') {
                    PublicKeyCredential.signalUnknownCredential({ rpId: lastPasskey.rpId, credentialId: lastPasskey.id })
                        .catch(function () { });
                }
            }

            function cancelAutofill() {
                if (passkeyTimer) {
                    clearTimeout(passkeyTimer);
                    passkeyTimer = null;
                }
                if (passkeyAbort) {
                    var controller = passkeyAbort;
                    passkeyAbort = null;
                    controller.abort();
                }
            }

            function armAutofill() {
                if (!passkeySupported || typeof PublicKeyCredential.isConditionalMediationAvailable !== 'function') return;
                PublicKeyCredential.isConditionalMediationAvailable().then(function (available) {
                    if (available) startAutofill();
                }).catch(function () { });
            }

            function startAutofill() {
                cancelAutofill();
                if (stage !== 'login' || inMfa || leaving || passkeyBusy || typeof AbortController !== 'function') return;
                var controller = new AbortController();
                passkeyAbort = controller;
                var isCurrent = function () { return passkeyAbort === controller; };
                fetchPasskeyOptions().then(function (options) {
                    if (!isCurrent()) return false;
                    passkeyTimer = setTimeout(startAutofill, Math.max(options.timeout - PASSKEY_RENEW_MS, PASSKEY_RETRY_MS));
                    return getPasskey(options, 'conditional', controller.signal).then(function (result) {
                        if (!isCurrent()) return false;
                        cancelAutofill();
                        passkeyRetries = 0;
                        clearAlert();
                        return submitPasskey(result).then(function () { return true; });
                    });
                }).catch(function (err) {
                    if (!isCurrent()) return false;
                    cancelAutofill();
                    if (!isPasskeyCancel(err)) console.log('Passkey autofill failed:', err);
                    if (passkeyRetries++ < PASSKEY_MAX_RETRIES) passkeyTimer = setTimeout(startAutofill, PASSKEY_RETRY_MS);
                    return false;
                }).then(function (submitted) {
                    if (submitted) armAutofill();
                });
            }

            function setPasskeyBusy(busy) {
                passkeyBusy = busy;
                $('passkey-btn').disabled = busy;
                $('submit-btn').disabled = busy;
                if (busy) {
                    hide($('passkey-icon'));
                    show($('passkey-spinner'));
                    setText($('passkey-label'), lt('login_passkey_wait'));
                } else {
                    show($('passkey-icon'));
                    hide($('passkey-spinner'));
                    setText($('passkey-label'), lt('login_passkey'));
                }
            }

            function signInWithPasskey() {
                if (stage !== 'login' || inMfa) return;
                clearAlert();
                cancelAutofill();
                setPasskeyBusy(true);
                fetchPasskeyOptions().then(function (options) {
                    return getPasskey(options, null, null);
                }).then(function (result) {
                    return submitPasskey(result);
                }).catch(function (err) {
                    if (isPasskeyCancel(err)) return;
                    console.log('Passkey sign-in failed:', err);
                    showError('login_passkey_failed');
                }).then(function () {
                    if (leaving) return;
                    setPasskeyBusy(false);
                    if (stage === 'login' && !inMfa) armAutofill();
                });
            }

            function startDevice() {
                stage = 'code';
                show($('lang-picker'));
                hide($('passkey-btn'));
                hide($('field-username'));
                hide($('field-password'));
                show($('field-device-code'));
                setText($('submit-btn'), lt('login_continue'));
                setText($('title'), lt('login_authorize_device'));
                setText($('subtitle'), lt('login_device_text'));
                var prefillCode = params.get('code');
                if (prefillCode) {
                    $('device-code').value = normalizeCode(prefillCode);
                    lookupDevice();
                } else {
                    focusFirst();
                }
            }

            function startAuthorization() {
                hide($('login-form'));
                if (!hasAuthorizationParams()) {
                    setText($('title'), lt('login_app_title'));
                    setText($('subtitle'), lt('login_app_text'));
                    showError('login_app_direct');
                    return;
                }
                setText($('subtitle'), lt('common_loading'));
                getJson('/api/auth/client?' + query).then(function (info) {
                    if (!info || typeof info !== 'object') throw new Error('malformed response');
                    if (typeof info.error === 'string') {
                        if (info.redirect === true) {
                            navigate(info.location);
                        } else {
                            showFatal(invalidMessage(info));
                        }
                        return;
                    }
                    clientInfo = info;
                    showLoginForm();
                }).catch(function (err) {
                    console.log('Client lookup failed:', err);
                    showFatal('login_failure');
                });
            }

            function submitLogin(e) {
                if (e) e.preventDefault();
                if (posting || leaving || passkeyBusy) return;
                clearAlert();

                if (stage === 'code') {
                    lookupDevice();
                    return;
                } else if (stage !== 'login') {
                    return;
                }

                if (inMfa) {
                    var otp = ($('otp').value || '').trim();
                    if (!otp) { showError('login_otp_missing'); return; }
                    if (!lastCreds) {
                        leaveMfaMode();
                        showError('login_session_expired');
                        return;
                    }
                    postLogin(buildRequest(lastCreds, otp));
                    return;
                }

                var username = ($('username').value || '').trim();
                var password = $('password').value || '';
                if (!username || !password) {
                    showError('login_credentials_missing');
                    return;
                }
                cancelAutofill();
                lastPasskey = null;
                lastCreds = { account_name: username, account_secret: password };
                postLogin(buildRequest(lastCreds, null)).then(armAutofill);
            }

            $('login-form').addEventListener('submit', submitLogin);
            $('passkey-btn').addEventListener('click', signInWithPasskey);
            $('allow-btn').addEventListener('click', function () {
                clearAlert();
                if (allowHandler) allowHandler();
            });
            $('deny-btn').addEventListener('click', function () {
                clearAlert();
                if (denyHandler) denyHandler();
            });

            $('otp').addEventListener('input', function () {
                this.value = this.value.replace(/\D/g, '');
                if (this.value.length === 6) submitLogin();
            });

            if (isDevice) startDevice(); else startAuthorization();
    }

    function applyBrand(brand, base) {
        brandName = typeof brand.displayName === 'string' ? brand.displayName : '';
        applyBrandStyle(brand.style);
        applyFavicon(brand, base);
    }

    var pages = {};

    window.UI = {
        pages: pages,
        $: $,
        setText: setText,
        show: show,
        hide: hide,
        clear: clear,
        readStore: readStore,
        writeStore: writeStore,
        withBrand: withBrand,
        loadBrand: loadBrand,
        applyBrand: applyBrand,
        renderBrandLogo: renderBrandLogo,
        renderPoweredBy: renderPoweredBy,
        textHash: textHash,
        LOGO: LOGO,
        setStrings: setStrings,
        initialStrings: initialStrings,
        locales: LOCALES,
        matchLocale: matchLocale,
        preferredLocale: preferredLocale,
        setDocumentLocale: setDocumentLocale,
        languageName: languageName,
        loadStrings: loadStrings
    };

    document.addEventListener('DOMContentLoaded', function () {
        var button = $('theme-toggle');
        if (button) {
            labelToggle(button);
            button.addEventListener('click', function () {
                setTheme(currentTheme() === 'dark' ? 'light' : 'dark');
                labelToggle(button);
            });
            if (media && media.addEventListener) {
                media.addEventListener('change', function () { labelToggle(button); });
            }
        }
        var page = document.body.getAttribute('data-page');
        var own = page === 'login' ? loginPage : page === 'signedOut' ? signedOutPage : null;
        if (own) {
            initialStrings.then(function (pack) {
                setDocumentLocale(pack.tag);
                setStrings(pack.table);
                own();
            }, function () { });
        }
        else if (page && Object.prototype.hasOwnProperty.call(pages, page)) pages[page]();
    });
})();
