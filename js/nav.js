// 巴适小集 · 全站共用的导航交互（所有页面都引入）
// 只做一件事：窄屏下点 ≡ 展开/收起横向导航，
// 放在独立文件里是为了避免 script.js（首页）与 pages.js（子页）各自实现一份，
// 同时引入时互相把 toggle 抵掉。

document.addEventListener('DOMContentLoaded', function () {

    var navMenu = document.querySelector('.nav__menu');
    var navMore = document.querySelector('.nav__more');
    if (!navMenu || !navMore) return;

    navMore.addEventListener('click', function (e) {
        e.stopPropagation();
        var open = navMenu.classList.toggle('nav__menu--open');
        navMore.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    // 点菜单里的链接后收起
    navMenu.addEventListener('click', function (e) {
        if (e.target.closest('a')) {
            navMenu.classList.remove('nav__menu--open');
            navMore.setAttribute('aria-expanded', 'false');
        }
    });

    // 点页面其他地方或按 Esc 收起
    document.addEventListener('click', function (e) {
        if (!navMenu.contains(e.target) && e.target !== navMore) {
            navMenu.classList.remove('nav__menu--open');
            navMore.setAttribute('aria-expanded', 'false');
        }
    });
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            navMenu.classList.remove('nav__menu--open');
            navMore.setAttribute('aria-expanded', 'false');
        }
    });
});
