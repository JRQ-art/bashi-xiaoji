// 巴适小集 · 滚动进场动效
// 用原生 IntersectionObserver 给区块做淡入上浮，不依赖任何第三方动画库。
// 系统开启“减少动态效果”时直接跳过，保证无障碍。

document.addEventListener('DOMContentLoaded', function () {

    // 首页用 .spots / .foods / .city-words，子页面用 .page-section，统一收集
    var targets = document.querySelectorAll(
        '.page-section, .spots, .foods, .city-words, .video-card, .craft, .project-links, .quote-block'
    );
    if (!targets.length) return;

    // 环境不支持或用户要求减少动效：保持元素原样显示，不做任何隐藏
    var prefersReduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduce || !('IntersectionObserver' in window)) return;

    var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target); // 只播一次，滚回去不再重放
        });
    }, { threshold: 0.06, rootMargin: '0px 0px -6% 0px' });

    targets.forEach(function (el) {
        el.classList.add('reveal');
        observer.observe(el);
    });
});
