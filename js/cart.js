// 巴适小集 · 购物车页脚本
// 功能：
// 1. 读取 localStorage 中的购物车数据并渲染列表（增删改后即时重绘）
// 2. 数量增减、单品删除、金额与运费实时汇总
// 3. 结算弹窗：收货信息校验、支付方式选择、模拟支付与订单号生成
// 4. 与首页 / 子页面共用的导航角标同步

document.addEventListener('DOMContentLoaded', function () {

    const CART_KEY = 'gf_cart_v1';
    const SESSION_KEY = 'gf_session_v1';
    const FREE_SHIPPING_LIMIT = 99; // 满 99 元免运费
    const SHIPPING_FEE = 8;         // 未满额时的运费

    const listBox = document.getElementById('cartList');
    const sumQty = document.getElementById('sumQty');
    const sumGoods = document.getElementById('sumGoods');
    const sumShip = document.getElementById('sumShip');
    const sumPay = document.getElementById('sumPay');
    const checkoutBtn = document.getElementById('checkoutBtn');
    const badge = document.getElementById('cartBadge');
    const toast = document.getElementById('toast');

    const modal = document.getElementById('payModal');
    const payForm = document.getElementById('payForm');
    const paySuccess = document.getElementById('paySuccess');
    const modalPay = document.getElementById('modalPay');
    const paySubmit = document.getElementById('paySubmit');
    const payClose = document.getElementById('payClose');
    const payTitle = document.getElementById('payTitle');
    const orderNoEl = document.getElementById('orderNo');
    const paidAmountEl = document.getElementById('paidAmount');

    let cart = readCart();

    // ========== 1. 数据读写 ==========
    function readCart() {
        try {
            const arr = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
            return Array.isArray(arr) ? arr : [];
        } catch (err) {
            return [];
        }
    }

    function saveCart() {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
        syncBadge();
    }

    function syncBadge() {
        if (!badge) return;
        const total = cart.reduce(function (sum, item) {
            return sum + (Number(item.qty) || 0);
        }, 0);
        badge.textContent = total > 99 ? '99+' : total;
        badge.dataset.count = total;
    }

    // ========== 2. 金额计算 ==========
    function calcTotals() {
        const goods = cart.reduce(function (sum, item) {
            return sum + (Number(item.price) || 0) * (Number(item.qty) || 0);
        }, 0);
        const qty = cart.reduce(function (sum, item) {
            return sum + (Number(item.qty) || 0);
        }, 0);

        // 免费商品（价格为 0）不参与运费判断，避免“0 元订单还要 8 元运费”
        let ship = 0;
        if (goods > 0 && goods < FREE_SHIPPING_LIMIT) {
            ship = SHIPPING_FEE;
        }
        return { goods: goods, qty: qty, ship: ship, pay: goods + ship };
    }

    // 整数直接显示，小数保留两位，避免出现 ¥12.00 这种冗余
    function money(n) {
        const v = Number(n) || 0;
        return Number.isInteger(v) ? String(v) : v.toFixed(2);
    }

    function escapeHtml(str) {
        return String(str).replace(/[&<>"']/g, function (ch) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
        });
    }

    // ========== 3. 渲染列表 ==========
    function render() {
        if (!listBox) return;

        if (cart.length === 0) {
            listBox.innerHTML = `
                <div class="cart-empty">
                    <div class="cart-empty__icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
                             stroke-linecap="round" stroke-linejoin="round">
                            <path d="M6 6h15l-1.5 9h-12z"></path>
                            <path d="M6 6l-1.5-3H2"></path>
                            <circle cx="9" cy="20" r="1.4"></circle>
                            <circle cx="18" cy="20" r="1.4"></circle>
                        </svg>
                    </div>
                    <h2 class="cart-empty__title">购物车还是空的</h2>
                    <p class="cart-empty__text">去挑几件蜀地好物吧，青瓷、蜀锦与川味小食都在等您。</p>
                    <a href="index.html#spots" class="cart-empty__btn">去挑选好物</a>
                </div>`;
        } else {
            listBox.innerHTML = cart.map(function (item) {
                const subtotal = (Number(item.price) || 0) * (Number(item.qty) || 0);
                return `
                    <article class="cart-row" data-name="${escapeHtml(item.name)}">
                        <img class="cart-row__img" src="${item.image || 'images/banner-1.jpg'}"
                             alt="${escapeHtml(item.name)}"
                             onerror="this.onerror=null;this.src='images/banner-1.jpg'">
                        <div class="cart-row__info">
                            <h2 class="cart-row__name">${escapeHtml(item.name)}</h2>
                            <p class="cart-row__unit">规格：1 ${escapeHtml(item.unit || '件')}</p>
                        </div>
                        <div class="cart-row__price">¥ ${money(item.price)}</div>
                        <div class="qty-box">
                            <button type="button" data-action="minus" aria-label="减少数量" ${item.qty <= 1 ? 'disabled' : ''}>−</button>
                            <span class="qty-box__value">${item.qty}</span>
                            <button type="button" data-action="plus" aria-label="增加数量" ${item.qty >= 99 ? 'disabled' : ''}>+</button>
                        </div>
                        <div class="cart-row__subtotal">¥ ${money(subtotal)}</div>
                        <button type="button" class="cart-row__del" data-action="del" aria-label="删除 ${escapeHtml(item.name)}">×</button>
                    </article>`;
            }).join('');
        }

        updateSummary();
    }

    function updateSummary() {
        const t = calcTotals();
        if (sumQty) sumQty.textContent = t.qty;
        if (sumGoods) sumGoods.textContent = money(t.goods);
        if (sumShip) sumShip.textContent = t.ship === 0 ? '免运费' : '¥ ' + money(t.ship);
        if (sumPay) sumPay.textContent = money(t.pay);
        if (checkoutBtn) checkoutBtn.disabled = cart.length === 0 || t.pay <= 0;
    }

    // ========== 4. 数量增减与删除（事件委托） ==========
    if (listBox) {
        listBox.addEventListener('click', function (e) {
            const btn = e.target.closest('[data-action]');
            if (!btn) return;
            const row = btn.closest('.cart-row');
            if (!row) return;

            const name = row.getAttribute('data-name');
            const index = cart.findIndex(function (item) { return item.name === name; });
            if (index === -1) return;

            const action = btn.getAttribute('data-action');

            if (action === 'plus') {
                cart[index].qty = Math.min(99, (Number(cart[index].qty) || 0) + 1);
            } else if (action === 'minus') {
                cart[index].qty = Math.max(1, (Number(cart[index].qty) || 1) - 1);
            } else if (action === 'del') {
                cart.splice(index, 1);
                showToast('已从购物车移除');
            }

            saveCart();
            render();
        });
    }

    // ========== 5. 轻提示 ==========
    let toastTimer = null;
    function showToast(text) {
        if (!toast) return;
        toast.textContent = text;
        toast.classList.add('toast--show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () {
            toast.classList.remove('toast--show');
        }, 1800);
    }

    // ========== 6. 结算弹窗 ==========
    function openModal() {
        if (!modal) return;
        const t = calcTotals();
        if (cart.length === 0 || t.pay <= 0) return;

        if (modalPay) modalPay.textContent = money(t.pay);
        if (payTitle) payTitle.textContent = '确认订单';
        paySuccess.hidden = true;
        payForm.hidden = false;
        paySubmit.disabled = false;
        paySubmit.textContent = '确认支付';

        prefillUser();
        modal.hidden = false;
        document.body.style.overflow = 'hidden';

        const firstEmpty = payForm.querySelector('input[type="text"], input[type="tel"]');
        if (firstEmpty) firstEmpty.focus();
    }

    function closeModal() {
        if (!modal) return;
        modal.hidden = true;
        document.body.style.overflow = '';
    }

    // 已登录用户自动带出昵称与手机号，减少重复输入
    function prefillUser() {
        if (!payForm) return;
        try {
            const session = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
            if (session) {
                const nameInput = document.getElementById('payName');
                const phoneInput = document.getElementById('payPhone');
                if (nameInput && !nameInput.value && session.name) nameInput.value = session.name;
                if (phoneInput && !phoneInput.value && session.phone) phoneInput.value = session.phone;
            }
        } catch (err) {
            /* 本地数据结构异常时忽略，不影响手动填写 */
        }
    }

    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', openModal);
    }
    if (payClose) {
        payClose.addEventListener('click', closeModal);
    }
    if (modal) {
        modal.addEventListener('click', function (e) {
            if (e.target.getAttribute('data-close')) closeModal();
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && !modal.hidden) closeModal();
        });
    }

    // ========== 7. 表单校验与模拟支付 ==========
    const fieldRules = [
        { id: 'payName', errorId: 'payNameError', test: function (v) { return v.length >= 2; }, message: '请输入至少 2 个字的收货人姓名' },
        { id: 'payPhone', errorId: 'payPhoneError', test: function (v) { return /^1[3-9]\d{9}$/.test(v); }, message: '请输入正确的 11 位手机号' },
        { id: 'payAddress', errorId: 'payAddressError', test: function (v) { return v.length >= 6; }, message: '请输入完整的收货地址（不少于 6 个字）' }
    ];

    function validateField(rule, silent) {
        const input = document.getElementById(rule.id);
        const errorEl = document.getElementById(rule.errorId);
        if (!input) return true;

        const value = input.value.trim();
        const ok = rule.test(value);

        if (!silent) {
            input.classList.toggle('is-error', !ok);
            if (errorEl) errorEl.textContent = ok ? '' : rule.message;
        }
        return ok;
    }

    // 失焦即校验，输入时清掉红框，减少用户反复试错
    fieldRules.forEach(function (rule) {
        const input = document.getElementById(rule.id);
        if (!input) return;
        input.addEventListener('blur', function () { validateField(rule); });
        input.addEventListener('input', function () {
            input.classList.remove('is-error');
            const errorEl = document.getElementById(rule.errorId);
            if (errorEl) errorEl.textContent = '';
        });
    });

    function generateOrderNo() {
        const d = new Date();
        const pad = function (n) { return String(n).padStart(2, '0'); };
        const stamp = '' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate())
            + pad(d.getHours()) + pad(d.getMinutes()) + pad(d.getSeconds());
        const rand = String(Math.floor(Math.random() * 900) + 100);
        return 'GF' + stamp + rand;
    }

    if (payForm) {
        payForm.addEventListener('submit', function (e) {
            e.preventDefault();

            let allOk = true;
            fieldRules.forEach(function (rule) {
                if (!validateField(rule)) allOk = false;
            });
            if (!allOk) {
                const firstError = payForm.querySelector('.is-error');
                if (firstError) firstError.focus();
                return;
            }

            const t = calcTotals();
            if (cart.length === 0 || t.pay <= 0) {
                showToast('购物车为空，无法支付');
                return;
            }

            // 模拟支付网关：按钮进入 loading，700ms 后返回成功
            paySubmit.disabled = true;
            paySubmit.textContent = '支付中…';

            setTimeout(function () {
                const method = payForm.querySelector('input[name="payMethod"]:checked');
                const methodName = method ? method.value : '微信支付';
                const orderNo = generateOrderNo();
                const amount = money(t.pay);

                if (orderNoEl) orderNoEl.textContent = orderNo;
                if (paidAmountEl) paidAmountEl.textContent = amount;

                // 结果文案带上支付方式与件数，让“模拟支付”也有完整回执感
                const note = paySuccess ? paySuccess.querySelector('.pay-success__text') : null;
                if (note) {
                    note.innerHTML = '订单号 <strong>' + orderNo + '</strong><br>'
                        + '实付 ¥ <strong>' + amount + '</strong>（' + methodName + '）· 共 '
                        + t.qty + ' 件商品，我们已收到你的订单。';
                }

                cart = [];
                saveCart();
                render();

                payTitle.textContent = '支付结果';
                payForm.hidden = true;
                paySuccess.hidden = false;
                paySubmit.disabled = false;
                paySubmit.textContent = '确认支付';
                payForm.reset();
                fieldRules.forEach(function (rule) {
                    const input = document.getElementById(rule.id);
                    if (input) input.classList.remove('is-error');
                    const errorEl = document.getElementById(rule.errorId);
                    if (errorEl) errorEl.textContent = '';
                });
            }, 700);
        });
    }

    // ========== 8. 初始化 ==========
    syncBadge();
    render();
});
