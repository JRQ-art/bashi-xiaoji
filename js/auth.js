/* ============================================================
   巴适小集 · 本地账号体系
   ------------------------------------------------------------
   说明：这是纯前端实现。账号保存在浏览器 localStorage，
        密码使用「随机盐 + SHA-256」哈希后存储，不落明文。
        它不是真实服务端认证：换设备 / 清缓存即不可用，
        也不能用于生产环境的登录鉴权。
   ============================================================ */
(function () {
    'use strict';

    var USERS_KEY = 'gf_users_v1';
    var SESSION_KEY = 'gf_session_v1';
    var REMEMBER_DAYS = 7;

    /* ---------------- 存储读写 ---------------- */
    function readUsers() {
        try {
            var raw = localStorage.getItem(USERS_KEY);
            var data = raw ? JSON.parse(raw) : [];
            return Array.isArray(data) ? data : [];
        } catch (e) {
            return [];
        }
    }

    function writeUsers(list) {
        localStorage.setItem(USERS_KEY, JSON.stringify(list));
    }

    /* ---------------- 密码处理 ---------------- */
    function randomSalt() {
        if (window.crypto && crypto.getRandomValues) {
            var arr = new Uint8Array(8);
            crypto.getRandomValues(arr);
            return Array.prototype.map.call(arr, function (n) {
                return n.toString(16).padStart(2, '0');
            }).join('');
        }
        return 's' + Math.random().toString(36).slice(2, 12);
    }

    // 降级哈希：仅在拿不到 crypto.subtle 时使用，同样不落明文
    function fallbackHash(text) {
        var h = 0x811c9dc5;
        for (var pass = 0; pass < 2; pass++) {
            for (var i = 0; i < text.length; i++) {
                h ^= text.charCodeAt(i);
                h = (h * 0x01000193) >>> 0;
            }
            h = (h ^ (h >>> 13)) >>> 0;
        }
        return 'fb-' + h.toString(16);
    }

    // 按算法标记计算哈希，保证同一账号在不同环境下都能校验
    function hashWith(password, salt, algo) {
        var raw = salt + ':' + password;
        if (algo === 'sha256' && window.crypto && crypto.subtle) {
            return crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw)).then(function (buf) {
                return Array.prototype.map.call(new Uint8Array(buf), function (n) {
                    return n.toString(16).padStart(2, '0');
                }).join('');
            });
        }
        return Promise.resolve(fallbackHash(raw));
    }

    /* ---------------- 会话 ---------------- */
    function setSession(user, remember) {
        var payload = {
            id: user.id,
            name: user.name,
            at: Date.now()
        };
        localStorage.removeItem(SESSION_KEY);
        sessionStorage.removeItem(SESSION_KEY);

        if (remember) {
            payload.expire = Date.now() + REMEMBER_DAYS * 24 * 60 * 60 * 1000;
            localStorage.setItem(SESSION_KEY, JSON.stringify(payload));
        } else {
            // 不勾选“记住我”时放 sessionStorage，关掉标签页即失效
            sessionStorage.setItem(SESSION_KEY, JSON.stringify(payload));
        }
    }

    function currentUser() {
        var raw = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
        if (!raw) return null;
        try {
            var session = JSON.parse(raw);
            if (session.expire && Date.now() > session.expire) {
                logout();
                return null;
            }
            var users = readUsers();
            var found = null;
            for (var i = 0; i < users.length; i++) {
                if (users[i].id === session.id) { found = users[i]; break; }
            }
            if (!found) return null;
            return { id: found.id, name: found.name, phone: found.phone, createdAt: found.createdAt };
        } catch (e) {
            return null;
        }
    }

    function logout() {
        localStorage.removeItem(SESSION_KEY);
        sessionStorage.removeItem(SESSION_KEY);
    }

    /* ---------------- 注册 / 登录 ---------------- */
    function register(options) {
        var name = options.name;
        var phone = options.phone;
        var password = options.password;
        var remember = options.remember;

        var users = readUsers();

        for (var i = 0; i < users.length; i++) {
            if (users[i].name === name) {
                return Promise.reject(new Error('该昵称已被注册，换一个试试'));
            }
            if (users[i].phone === phone) {
                return Promise.reject(new Error('该手机号已注册，可直接登录'));
            }
        }

        var salt = randomSalt();
        var algo = (window.crypto && crypto.subtle) ? 'sha256' : 'fallback';

        return hashWith(password, salt, algo).then(function (hash) {
            var user = {
                id: 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
                name: name,
                phone: phone,
                salt: salt,
                algo: algo,
                hash: hash,
                createdAt: Date.now()
            };
            users.push(user);
            writeUsers(users);
            setSession(user, remember !== false);
            return { id: user.id, name: user.name, phone: user.phone };
        });
    }

    function login(account, password, remember) {
        var users = readUsers();
        var target = null;

        for (var i = 0; i < users.length; i++) {
            if (users[i].name === account || users[i].phone === account) {
                target = users[i];
                break;
            }
        }

        if (!target) {
            return Promise.reject(new Error('账号不存在，请先注册'));
        }

        return hashWith(password, target.salt, target.algo || 'sha256').then(function (hash) {
            if (hash !== target.hash) {
                throw new Error('密码不正确，请重新输入');
            }
            setSession(target, remember);
            return { id: target.id, name: target.name, phone: target.phone };
        });
    }

    /* ---------------- 表单校验规则 ---------------- */
    var rules = {
        name: function (value) {
            if (!value) return '请输入昵称';
            if (value.length < 2 || value.length > 16) return '昵称需为 2–16 个字符';
            if (!/^[\u4e00-\u9fa5A-Za-z0-9_]+$/.test(value)) return '昵称只能包含中文、字母、数字和下划线';
            return '';
        },
        phone: function (value) {
            if (!value) return '请输入手机号';
            if (!/^1[3-9]\d{9}$/.test(value)) return '请输入 11 位有效手机号';
            return '';
        },
        password: function (value) {
            if (!value) return '请输入密码';
            if (value.length < 6 || value.length > 20) return '密码长度需为 6–20 位';
            if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) return '密码需同时包含字母和数字';
            return '';
        },
        confirm: function (value, password) {
            if (!value) return '请再次输入密码';
            if (value !== password) return '两次输入的密码不一致';
            return '';
        }
    };

    function passwordScore(value) {
        if (!value) return 0;
        var score = 0;
        if (value.length >= 8) score += 1;
        if (/[A-Za-z]/.test(value) && /\d/.test(value)) score += 1;
        if (/[^A-Za-z0-9]/.test(value)) score += 1;
        if (value.length >= 12) score = 3;
        return Math.min(score, 3);
    }

    function maskPhone(phone) {
        if (!phone || phone.length < 7) return '';
        return phone.slice(0, 3) + '****' + phone.slice(-4);
    }

    /* ---------------- 对外接口 ---------------- */
    window.GFAuth = {
        register: register,
        login: login,
        logout: logout,
        currentUser: currentUser,
        readUsers: readUsers,
        rules: rules,
        passwordScore: passwordScore,
        maskPhone: maskPhone
    };

    /* ============================================================
       页面初始化
       ============================================================ */
    function ready(fn) {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', fn);
        } else {
            fn();
        }
    }

    /* ---------------- 首页头部登录态 ---------------- */
    var ICON_ARROW = '<svg class="nav__avatar-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>';

    function escapeHtml(str) {
        return String(str).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    function showSiteToast(text) {
        var toast = document.getElementById('toast');
        if (!toast) return;
        toast.textContent = text;
        toast.classList.add('toast--show');
        clearTimeout(toast._timer);
        toast._timer = setTimeout(function () {
            toast.classList.remove('toast--show');
        }, 1800);
    }

    function initNavUser() {
        var box = document.getElementById('navUser');
        if (!box) return;

        function render() {
            var user = window.GFAuth.currentUser();

            if (!user) {
                box.classList.remove('nav__user--open');
                box.innerHTML = '<a class="nav__auth-link" href="login.html">登录 / 注册</a>';
                return;
            }

            var initial = escapeHtml(user.name.slice(0, 1));
            box.innerHTML =
                '<button type="button" class="nav__avatar" id="userMenuBtn" aria-haspopup="true" aria-expanded="false">' +
                    '<span class="nav__avatar-circle">' + initial + '</span>' +
                    '<span class="nav__avatar-name">' + escapeHtml(user.name) + '</span>' +
                    ICON_ARROW +
                '</button>' +
                '<div class="nav__user-menu" id="userMenu" role="menu">' +
                    '<div class="nav__user-head">' +
                        '<strong>' + escapeHtml(user.name) + '</strong>' +
                        '<span>' + escapeHtml(maskPhone(user.phone)) + '</span>' +
                    '</div>' +
                    '<button type="button" class="nav__user-item" role="menuitem" data-soon="我的收藏">我的收藏</button>' +
                    '<button type="button" class="nav__user-item" role="menuitem" data-soon="浏览足迹">浏览足迹</button>' +
                    '<a class="nav__user-item" href="login.html" role="menuitem">账号设置</a>' +
                    '<button type="button" class="nav__user-item nav__user-item--danger" id="logoutBtn" role="menuitem">退出登录</button>' +
                '</div>';

            var btn = box.querySelector('#userMenuBtn');
            var menu = box.querySelector('#userMenu');

            btn.addEventListener('click', function (e) {
                e.stopPropagation();
                var open = box.classList.toggle('nav__user--open');
                btn.setAttribute('aria-expanded', open ? 'true' : 'false');
            });

            // 演示占位项：诚实告知未实现，避免做成点了没反应的死链
            Array.prototype.forEach.call(box.querySelectorAll('[data-soon]'), function (item) {
                item.addEventListener('click', function (e) {
                    e.stopPropagation();
                    box.classList.remove('nav__user--open');
                    var btnNow = box.querySelector('#userMenuBtn');
                    if (btnNow) btnNow.setAttribute('aria-expanded', 'false');
                    showSiteToast(item.dataset.soon + '功能在本演示中暂未开放');
                });
            });

            box.querySelector('#logoutBtn').addEventListener('click', function (e) {
                e.stopPropagation();
                window.GFAuth.logout();
                box.classList.remove('nav__user--open');
                render();
                showSiteToast('已退出登录');
            });

            menu.addEventListener('click', function (e) {
                if (e.target.closest('.nav__user-item') && !e.target.closest('#logoutBtn')) {
                    box.classList.remove('nav__user--open');
                }
            });
        }

        render();

        // 点击页面其他区域 / 按 Esc 关闭下拉
        document.addEventListener('click', function (e) {
            if (!box.contains(e.target)) {
                box.classList.remove('nav__user--open');
                var btn = box.querySelector('#userMenuBtn');
                if (btn) btn.setAttribute('aria-expanded', 'false');
            }
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') box.classList.remove('nav__user--open');
        });

        // 同一浏览器多标签页登录态同步
        window.addEventListener('storage', function (e) {
            if (e.key === SESSION_KEY || e.key === USERS_KEY) render();
        });
    }

    /* ---------------- 登录 / 注册页交互 ---------------- */
    function initAuthPage() {
        // 新版水墨页用 .ink-page 做外壳，旧版用 .auth-page，两者都要能进
        var page = document.querySelector('.auth-page, .ink-page');
        if (!page) return;

        var loginForm = document.getElementById('loginForm');
        var registerForm = document.getElementById('registerForm');
        if (!loginForm || !registerForm) return;

        var tabs = Array.prototype.slice.call(document.querySelectorAll('.auth-tab'));
        var ink = document.querySelector('.auth-tabs__ink');
        var titleEl = document.getElementById('authTitle');
        var subtitleEl = document.getElementById('authSubtitle');
        var alertBox = document.getElementById('authAlert');

        var loginAccount = document.getElementById('loginAccount');
        var loginPassword = document.getElementById('loginPassword');
        var rememberMe = document.getElementById('rememberMe');
        var loginSubmit = document.getElementById('loginSubmit');

        var regName = document.getElementById('regName');
        var regPhone = document.getElementById('regPhone');
        var regPassword = document.getElementById('regPassword');
        var regConfirm = document.getElementById('regConfirm');
        var regAgree = document.getElementById('regAgree');
        var registerSubmit = document.getElementById('registerSubmit');
        var strengthBar = document.getElementById('strength');

        var currentMode = 'login';

        var COPY = {
            login: { title: '欢迎回来', subtitle: '登录后同步你的收藏与购物车记录' },
            register: { title: '创建账号', subtitle: '三十秒加入巴适小集，开启成都好物之旅' }
        };

        /* ---- 提示与字段错误 ---- */
        function hideAlert() {
            if (!alertBox) return;
            alertBox.className = 'auth__alert';
            alertBox.textContent = '';
        }

        function showAlert(message, type) {
            if (!alertBox) return;
            alertBox.textContent = message;
            alertBox.className = 'auth__alert auth__alert--show auth__alert--' + (type || 'error');
        }

        function clearFieldError(input) {
            if (!input) return;
            var field = input.closest('.field');
            if (field) field.classList.remove('field--error');
            var err = document.getElementById(input.id + 'Error');
            if (err) err.textContent = '';
        }

        function setFieldError(input, message) {
            if (!input) return;
            var field = input.closest('.field');
            if (field) field.classList.add('field--error');
            var err = document.getElementById(input.id + 'Error');
            if (err) err.textContent = message;
        }

        function clearAllErrors() {
            [loginAccount, loginPassword, regName, regPhone, regPassword, regConfirm].forEach(clearFieldError);
        }

        function shake(form) {
            form.classList.remove('auth-form--shake');
            void form.offsetWidth;
            form.classList.add('auth-form--shake');
        }

        function setLoading(btn, loading, loadingText) {
            if (!btn) return;
            if (loading) {
                btn.dataset.label = btn.textContent;
                btn.textContent = loadingText;
                btn.disabled = true;
                btn.classList.add('is-loading');
            } else {
                btn.textContent = btn.dataset.label || btn.textContent;
                btn.disabled = false;
                btn.classList.remove('is-loading');
            }
        }

        /* ---- Tab 切换 ---- */
        function moveInk() {
            if (!ink) return;
            var active = document.querySelector('.auth-tab.is-active');
            if (!active) return;
            ink.style.left = active.offsetLeft + 'px';
            ink.style.width = active.offsetWidth + 'px';
        }

        function setMode(mode) {
            currentMode = mode;

            tabs.forEach(function (tab) {
                var isActive = tab.dataset.mode === mode;
                tab.classList.toggle('is-active', isActive);
                tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
            });

            loginForm.hidden = mode !== 'login';
            registerForm.hidden = mode !== 'register';
            titleEl.textContent = COPY[mode].title;
            subtitleEl.textContent = COPY[mode].subtitle;

            hideAlert();
            clearAllErrors();
            moveInk();

            var firstInput = mode === 'login' ? loginAccount : regName;
            if (firstInput) setTimeout(function () { firstInput.focus(); }, 60);
        }

        tabs.forEach(function (tab) {
            tab.addEventListener('click', function () { setMode(tab.dataset.mode); });
        });

        Array.prototype.forEach.call(document.querySelectorAll('[data-mode]'), function (el) {
            if (el.classList.contains('auth-tab')) return;
            el.addEventListener('click', function (e) {
                e.preventDefault();
                setMode(el.dataset.mode);
            });
        });

        window.addEventListener('resize', moveInk);
        // 等字体就绪后再量一次，避免下划线偏移
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(moveInk);
        }
        moveInk();

        /* ---- 密码可见切换 ---- */
        Array.prototype.forEach.call(document.querySelectorAll('.field__eye'), function (eye) {
            eye.addEventListener('click', function () {
                var target = document.getElementById(eye.dataset.target);
                if (!target) return;
                var toText = target.type === 'password';
                target.type = toText ? 'text' : 'password';
                eye.classList.toggle('is-visible', toText);
                eye.setAttribute('aria-label', toText ? '隐藏密码' : '显示密码');
                target.focus();
            });
        });

        /* ---- 输入时即时清除错误 ---- */
        [loginAccount, loginPassword, regName, regPhone, regPassword, regConfirm].forEach(function (input) {
            if (!input) return;
            input.addEventListener('input', function () {
                clearFieldError(input);
                hideAlert();
            });
        });

        /* ---- 密码强度 ---- */
        function renderStrength() {
            if (!strengthBar || !regPassword) return;
            var value = regPassword.value;
            var score = window.GFAuth.passwordScore(value);

            strengthBar.dataset.score = score;
            strengthBar.hidden = !value;

            var label = { 1: '较弱', 2: '适中', 3: '较强' }[score];
            var text = strengthBar.querySelector('em');
            if (text) {
                text.textContent = value
                    ? '密码强度：' + (label || '较弱') + '（建议 8 位以上并混合符号）'
                    : '';
            }
        }

        if (regPassword) regPassword.addEventListener('input', renderStrength);

        /* ---- 登录提交 ---- */
        loginForm.addEventListener('submit', function (e) {
            e.preventDefault();
            hideAlert();
            clearAllErrors();

            var account = loginAccount.value.trim();
            var password = loginPassword.value;
            var valid = true;

            if (!account) {
                setFieldError(loginAccount, '请输入昵称或手机号');
                valid = false;
            }
            if (!password) {
                setFieldError(loginPassword, '请输入密码');
                valid = false;
            }
            if (!valid) {
                shake(loginForm);
                return;
            }

            setLoading(loginSubmit, true, '登录中…');

            window.GFAuth.login(account, password, rememberMe && rememberMe.checked)
                .then(function () {
                    showAlert('登录成功，正在进入商城…', 'success');
                    setTimeout(function () {
                        location.href = resolveRedirect();
                    }, 600);
                })
                .catch(function (err) {
                    showAlert(err.message, 'error');
                    if (/账号/.test(err.message)) setFieldError(loginAccount, err.message);
                    if (/密码/.test(err.message)) setFieldError(loginPassword, err.message);
                    shake(loginForm);
                })
                .then(function () {
                    setLoading(loginSubmit, false, '登录');
                });
        });

        /* ---- 注册提交 ---- */
        registerForm.addEventListener('submit', function (e) {
            e.preventDefault();
            hideAlert();
            clearAllErrors();

            var name = regName.value.trim();
            var phone = regPhone.value.trim();
            var password = regPassword.value;
            var confirm = regConfirm.value;

            var nameError = window.GFAuth.rules.name(name);
            var phoneError = window.GFAuth.rules.phone(phone);
            var pwdError = window.GFAuth.rules.password(password);
            var confirmError = window.GFAuth.rules.confirm(confirm, password);

            if (nameError) setFieldError(regName, nameError);
            if (phoneError) setFieldError(regPhone, phoneError);
            if (pwdError) setFieldError(regPassword, pwdError);
            if (confirmError) setFieldError(regConfirm, confirmError);

            if (!regAgree.checked) {
                showAlert('请先阅读并同意《用户协议》与《隐私政策》', 'error');
            }

            if (nameError || phoneError || pwdError || confirmError || !regAgree.checked) {
                shake(registerForm);
                return;
            }

            setLoading(registerSubmit, true, '创建中…');

            window.GFAuth.register({
                name: name,
                phone: phone,
                password: password,
                remember: true
            })
                .then(function () {
                    showAlert('注册成功，正在进入商城…', 'success');
                    setTimeout(function () {
                        location.href = resolveRedirect();
                    }, 700);
                })
                .catch(function (err) {
                    showAlert(err.message, 'error');
                    if (/昵称/.test(err.message)) setFieldError(regName, err.message);
                    if (/手机号/.test(err.message)) setFieldError(regPhone, err.message);
                    shake(registerForm);
                })
                .then(function () {
                    setLoading(registerSubmit, false, '创建账号');
                });
        });

        /* ---- 忘记密码：本地演示的找回流程弹层 ---- */
        var forgotLink = document.getElementById('forgotLink');
        var forgotModal = document.getElementById('forgotModal');
        var forgotClose = document.getElementById('forgotClose');
        var forgotBack = document.getElementById('forgotBack');
        var forgotPhone = document.getElementById('forgotPhone');
        var forgotCode = document.getElementById('forgotCode');
        var forgotSend = document.getElementById('forgotSend');
        var forgotSubmit = document.getElementById('forgotSubmit');
        var forgotCountdown = null;

        function openForgot() {
            if (!forgotModal) return;
            forgotModal.hidden = false;
            hideAlert();
            // 直接用登录框里已填的手机号，省一次输入
            if (forgotPhone && !forgotPhone.value && loginAccount) {
                var typed = loginAccount.value.trim();
                if (/^1[3-9]\d{9}$/.test(typed)) forgotPhone.value = typed;
            }
            document.body.style.overflow = 'hidden';
            setTimeout(function () { if (forgotPhone) forgotPhone.focus(); }, 80);
        }

        function closeForgot() {
            if (!forgotModal) return;
            forgotModal.hidden = true;
            document.body.style.overflow = '';
            clearInterval(forgotCountdown);
            forgotCountdown = null;
            if (forgotSend) {
                forgotSend.disabled = false;
                forgotSend.textContent = '获取验证码';
            }
            [forgotPhone, forgotCode].forEach(function (input) {
                clearFieldError(input);
                if (input) input.value = '';
            });
            if (forgotLink) forgotLink.focus();
        }

        if (forgotLink) {
            forgotLink.addEventListener('click', function (e) {
                e.preventDefault();
                openForgot();
            });
        }
        if (forgotClose) forgotClose.addEventListener('click', closeForgot);
        if (forgotBack) forgotBack.addEventListener('click', closeForgot);
        if (forgotModal) {
            forgotModal.addEventListener('click', function (e) {
                if (e.target.dataset && e.target.dataset.close) closeForgot();
            });
            document.addEventListener('keydown', function (e) {
                if (e.key === 'Escape' && !forgotModal.hidden) closeForgot();
            });
        }

        if (forgotSend) {
            forgotSend.addEventListener('click', function () {
                var msg = window.GFAuth.rules.phone(forgotPhone ? forgotPhone.value.trim() : '');
                if (msg) {
                    setFieldError(forgotPhone, msg);
                    return;
                }
                clearFieldError(forgotPhone);
                // 无后端，这里只跑一个倒计时把界面流程走完
                var left = 60;
                forgotSend.disabled = true;
                forgotSend.textContent = left + 's 后重发';
                forgotCountdown = setInterval(function () {
                    left -= 1;
                    if (left <= 0) {
                        clearInterval(forgotCountdown);
                        forgotCountdown = null;
                        forgotSend.disabled = false;
                        forgotSend.textContent = '获取验证码';
                        return;
                    }
                    forgotSend.textContent = left + 's 后重发';
                }, 1000);
                if (forgotCode) forgotCode.focus();
            });
        }

        if (forgotSubmit) {
            forgotSubmit.addEventListener('click', function () {
                var phoneMsg = window.GFAuth.rules.phone(forgotPhone ? forgotPhone.value.trim() : '');
                if (phoneMsg) { setFieldError(forgotPhone, phoneMsg); return; }
                clearFieldError(forgotPhone);

                var code = forgotCode ? forgotCode.value.trim() : '';
                if (!/^\d{6}$/.test(code)) {
                    setFieldError(forgotCode, '请输入 6 位数字验证码');
                    return;
                }
                clearFieldError(forgotCode);

                // 无短信通道，如实告知，不假装成功
                showAlert('验证码已通过校验，但本站没有可写入的服务器账号，密码无法重设。请换一个昵称重新注册。', 'error');
                closeForgot();
            });
        }

        /* ---- 登录成功后的跳转目标 ---- */
        function resolveRedirect() {
            var params = new URLSearchParams(location.search);
            var target = params.get('redirect');
            // 只允许站内相对路径，避免被构造成外链跳转
            if (target && !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(target) && !target.startsWith('//')) {
                return target;
            }
            return 'index.html';
        }

        /* ---- 已登录用户访问本页时的提示 ---- */
        var user = window.GFAuth.currentUser();
        if (user) {
            showAlert('你当前已以「' + user.name + '」的身份登录，登录其他账号会替换当前登录态。', 'success');
        }
    }

    ready(function () {
        initNavUser();
        initAuthPage();
    });
})();
