/* 背景音乐：《兰亭序》 —— 导航栏播放/暂停按钮 + 跨页面续播 */
(function () {
    'use strict';

    var STORE = 'gf_bgm_v1';
    var audio = document.getElementById('bgm');
    var btn = document.getElementById('bgmBtn');
    if (!audio || !btn) { return; }

    var state = { playing: false, time: 0 };
    try {
        var raw = sessionStorage.getItem(STORE);
        if (raw) { state = JSON.parse(raw) || state; }
    } catch (e) { /* 忽略隐私模式等异常 */ }

    function save() {
        try {
            sessionStorage.setItem(STORE, JSON.stringify({
                playing: !audio.paused,
                time: audio.currentTime || 0
            }));
        } catch (e) { /* 忽略 */ }
    }

    function paint() {
        var on = !audio.paused;
        btn.classList.toggle('is-playing', on);
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        btn.setAttribute('aria-label', on ? '暂停背景音乐' : '播放背景音乐');
        btn.title = on ? '暂停：《兰亭序》' : '播放：《兰亭序》';
    }

    function play() {
        var p = audio.play();
        if (p && typeof p.catch === 'function') {
            p.catch(function () { paint(); });
        }
    }

    audio.addEventListener('play', paint);
    audio.addEventListener('pause', paint);
    audio.addEventListener('ended', paint);

    btn.addEventListener('click', function () {
        if (audio.paused) { play(); } else { audio.pause(); save(); }
    });

    // 记住进度：播放中每秒存一次，离开页面前再存一次
    setInterval(function () { if (!audio.paused) { save(); } }, 1000);
    window.addEventListener('pagehide', save);
    window.addEventListener('beforeunload', save);

    // 续播：同一标签页内切换页面后，接着上一段继续
    if (state.time > 0) {
        try { audio.currentTime = state.time; } catch (e) { /* 元数据未就绪则忽略 */ }
    }
    if (state.playing) {
        // 浏览器可能拦截无用户手势的自动播放，失败就安静地停在暂停态
        play();
    }

    paint();
})();
