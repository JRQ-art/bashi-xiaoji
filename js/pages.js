// 巴适小集 · 子页面脚本（culture.html / food.html / about.html 共用）
// 首页的商品渲染逻辑不在这里，避免子页面因缺少容器而报错

document.addEventListener('DOMContentLoaded', function () {

    // 1. 导航滚动阴影（与首页保持一致的观感）
    var header = document.getElementById('header');
    if (header) {
        var onScroll = function () {
            header.classList.toggle('header--scrolled', window.scrollY > 8);
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
    }

    // 2. 搜索：子页面没有商品列表，统一跳回首页并带上关键词
    var searchInput = document.getElementById('site-search');
    var searchBtn = document.querySelector('.search__btn');
    var goSearch = function () {
        var q = searchInput ? searchInput.value.trim() : '';
        window.location.href = q
            ? 'index.html?q=' + encodeURIComponent(q) + '#spots'
            : 'index.html#spots';
    };
    if (searchBtn) searchBtn.addEventListener('click', goSearch);
    if (searchInput) {
        searchInput.addEventListener('keydown', function (e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                goSearch();
            }
        });
    }

    // 3. 购物车角标：与首页、cart.html 共用 gf_cart_v1，按件数求和
    var badge = document.getElementById('cartBadge');
    if (badge) {
        var count = 0;
        try {
            var cartList = JSON.parse(window.localStorage.getItem('gf_cart_v1') || '[]');
            if (Array.isArray(cartList)) {
                count = cartList.reduce(function (sum, item) {
                    return sum + (Number(item.qty) || 0);
                }, 0);
            }
        } catch (err) {
            count = 0;
        }
        badge.textContent = count > 99 ? '99+' : count;
        badge.dataset.count = count;
    }

});
