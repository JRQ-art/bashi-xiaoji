// 巴适小集 · 页内影像播放器（culture.html / about.html 引入）
// 视频文件放在本站 video/ 目录，点击封面后在原位注入原生 <video>，
// 播放全程在页内完成：不跳转外部站点、不依赖第三方播放器与外网。
//
// 一处脚本支持多个播放器：每张 .video-card__frame 用 data-* 描述自己的片源，
//   data-src       片源路径（必填）
//   data-poster    封面图，缺省时沿用容器里已有的封面图
//   data-label     <video> 的无障碍名称
//   data-fallback  片源缺失时的兜底文案

document.addEventListener('DOMContentLoaded', function () {

    var frames = document.querySelectorAll('.video-card__frame');

    Array.prototype.forEach.call(frames, function (frame) {
        var cover = frame.querySelector('.video-cover');
        var src = frame.getAttribute('data-src');
        if (!cover || !src) return;

        cover.addEventListener('click', function () {
            var poster = frame.getAttribute('data-poster');
            if (!poster) {
                var coverImg = cover.querySelector('img');
                poster = coverImg ? coverImg.getAttribute('src') : '';
            }

            var video = document.createElement('video');
            video.className = 'video-player';
            video.controls = true;
            video.preload = 'auto';
            video.setAttribute('playsinline', '');
            if (poster) video.setAttribute('poster', poster);

            var label = frame.getAttribute('data-label');
            if (label) video.setAttribute('aria-label', label);

            var source = document.createElement('source');
            source.src = src;
            source.type = 'video/mp4';
            video.appendChild(source);
            video.appendChild(document.createTextNode('你的浏览器不支持 HTML5 视频播放，请改用 Chrome、Edge 等现代浏览器。'));

            // 文件缺失或编码不被支持时给一行兜底文案，而不是留一块黑屏
            video.addEventListener('error', function () {
                var tip = frame.getAttribute('data-fallback') || '视频加载失败，请确认文件路径与格式是否正确。';
                frame.innerHTML = '<p class="video-fallback">' + tip + '</p>';
            });

            // 片源是竖屏（720×1280）时换一套版式：限定高度、左右居中，避免 16:9 容器里两侧大片黑边
            video.addEventListener('loadedmetadata', function () {
                if (video.videoHeight > video.videoWidth) {
                    frame.classList.add('video-card__frame--portrait');
                }
            });

            frame.innerHTML = '';
            frame.appendChild(video);

            // 点击后直接开播；被浏览器自动播放策略拦下时静默停在就绪态，交给原生控制条
            var played = video.play();
            if (played && typeof played.catch === 'function') {
                played.catch(function () { /* 忽略，用户可手动点播放 */ });
            }
        });
    });
});
