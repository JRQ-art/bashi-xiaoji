// 巴适小集 · 新中式现代商城首页 页面脚本
// 功能：
// 1. 商品 / 美食卡片渲染（数据与图片一一对应）
// 2. 轮播图自动播放、切换与文案联动
// 3. 分类筛选 + 关键词搜索（两者联动）
// 4. 购物车计数与加入反馈
// 5. 页脚二维码图案绘制、返回顶部、导航滚动阴影

document.addEventListener('DOMContentLoaded', () => {

    // 本文件是首页专用脚本（商品渲染、轮播、筛选）。子页面没有这些容器，
    // 在这里统一早退，避免被误引时在 console 抛 null 报错。
    if (!document.querySelector('.banner') && !document.getElementById('spotsGrid')) {
        return;
    }

    // ========== 1. 数据源（图片与文案严格对应 assets 目录素材） ==========
    // 字段说明：name 名称 / desc 描述 / tags 标签 / image 配图 / price 价格 / unit 单位
    //          hot 热销 / isNew 新品 / cat 归属分类（goods 蜀地好物、life 生活美学）
    const spotsData = [
        {
            name: '宽窄巷子', desc: '青砖灰瓦，老成都生活的缩影',
            tags: ['5A景区', '网红打卡'], image: 'images/kuanzhai.jpg',
            price: 0, unit: '门票', hot: true, isNew: false, cat: 'goods'
        },
        {
            name: '大熊猫繁殖研究基地', desc: '国宝熊猫的家园，萌萌哒',
            tags: ['亲子友好', '网红打卡'], image: 'images/panda.jpg',
            price: 55, unit: '门票', hot: true, isNew: false, cat: 'life'
        },
        {
            name: '锦里古街', desc: '巴蜀风情与美食的聚集地',
            tags: ['免费开放', '历史文化'], image: 'images/jinli.jpg',
            price: 0, unit: '门票', hot: false, isNew: false, cat: 'life'
        },
        {
            name: '武侯祠博物馆', desc: '三国文化圣地，历史厚重',
            tags: ['5A景区', '历史文化'], image: 'images/wuhou.jpg',
            price: 50, unit: '门票', hot: true, isNew: false, cat: 'goods'
        },
        {
            name: '人民公园', desc: '市民休闲好去处，喝茶摆龙门阵',
            tags: ['免费开放', '老成都'], image: 'images/renmin.jpg',
            price: 0, unit: '门票', hot: false, isNew: false, cat: 'life'
        },
        {
            name: '杜甫草堂', desc: '诗圣故居，竹林清幽',
            tags: ['历史文化', '园林'], image: 'images/dufu.jpg',
            price: 50, unit: '门票', hot: false, isNew: false, cat: 'goods'
        },
        {
            name: '东郊记忆', desc: '工业遗址改造的文创园区',
            tags: ['网红打卡', '工业风'], image: 'images/dongjiao.jpg',
            price: 0, unit: '门票', hot: false, isNew: true, cat: 'life'
        },
        {
            name: '春熙路', desc: '成都购物与地标中心',
            tags: ['网红打卡', '商圈'], image: 'images/chunxi.jpg',
            price: 0, unit: '门票', hot: true, isNew: false, cat: 'life'
        },
        {
            name: '文殊院', desc: '古刹禅意，祈福纳祥',
            tags: ['历史文化', '祈福'], image: 'images/wenshu.jpg',
            price: 5, unit: '门票', hot: false, isNew: false, cat: 'goods'
        },
        {
            name: '青羊宫', desc: '道教名宫，安静祥和',
            tags: ['历史文化', '清幽'], image: 'images/qingyang.jpg',
            price: 10, unit: '门票', hot: false, isNew: true, cat: 'goods'
        }
    ];

    const foodsData = [
        {
            name: '担担面', desc: '麻辣鲜香，经典小面',
            tags: ['必点', '地道小吃'], image: 'images/dandanmian.jpg',
            price: 12, unit: '份', hot: true, isNew: false, cat: 'life'
        },
        {
            name: '龙抄手', desc: '皮薄馅大，汤鲜肉嫩',
            tags: ['老字号', '清淡'], image: 'images/longchaoshou.jpg',
            price: 18, unit: '份', hot: false, isNew: false, cat: 'life'
        },
        {
            name: '赵先生牛肉饼', desc: '酥脆多汁，老字号锅盔',
            tags: ['老字号', '必点'], image: 'images/niuroubing.jpg',
            price: 15, unit: '个', hot: true, isNew: false, cat: 'life'
        },
        {
            name: '灯影牛肉', desc: '薄如灯影，麻辣鲜香',
            tags: ['地道小吃', '伴手礼'], image: 'images/dengying.jpg',
            price: 45, unit: '袋', hot: false, isNew: false, cat: 'life'
        },
        {
            name: '甜皮鸭', desc: '色泽红亮，咸甜适中',
            tags: ['人气推荐', '卤味'], image: 'images/tianpiya.jpg',
            price: 68, unit: '半只', hot: true, isNew: false, cat: 'life'
        },
        {
            name: '老成都火锅', desc: '红油翻滚，麻辣过瘾',
            tags: ['必点', '人气推荐'], image: 'images/huoguo.jpg',
            price: 128, unit: '人均', hot: true, isNew: false, cat: 'life'
        },
        {
            name: '串串香', desc: '串串麻辣，好吃不停',
            tags: ['人气推荐', '市井味'], image: 'images/chuanchuan.jpg',
            price: 68, unit: '人均', hot: false, isNew: false, cat: 'life'
        },
        {
            name: '三大炮', desc: '糯米甜点，软糯香甜',
            tags: ['地道小吃', '甜品'], image: 'images/sandapao.jpg',
            price: 10, unit: '份', hot: false, isNew: true, cat: 'life'
        },
        {
            name: '钟水饺', desc: '红油水饺，甜辣鲜香',
            tags: ['老字号', '微辣'], image: 'images/zhongshuijiao.jpg',
            price: 16, unit: '份', hot: false, isNew: false, cat: 'life'
        },
        {
            name: '藕香斋素菜', desc: '养生素菜，清淡可口',
            tags: ['素食', '清雅'], image: 'images/sucai.jpg',
            price: 38, unit: '份', hot: false, isNew: true, cat: 'goods'
        }
    ];

    // ========== 2. 卡片渲染 ==========
    const spotsGrid = document.getElementById('spotsGrid');
    const foodsGrid = document.getElementById('foodsGrid');

    // 图片加载失败时的兜底：内联 SVG 渐变占位，避免出现破图
    const FALLBACK_IMG = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="520">' +
        '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0" stop-color="#e8f2f0"/><stop offset="1" stop-color="#F7F5EE"/>' +
        '</linearGradient></defs>' +
        '<rect width="800" height="520" fill="url(#g)"/>' +
        '<text x="400" y="270" text-anchor="middle" font-size="26" fill="#008B74" font-family="sans-serif">巴适小集</text>' +
        '</svg>'
    );

    // 单张卡片模板（对象数组 + 模板字符串）
    const buildCard = (item) => {
        const tagsHtml = item.tags
            .map((tag) => `<span class="product-card__tag">${tag}</span>`)
            .join('');

        // 标签：新品优先显示 NEW，其次显示 HOT
        let badgeHtml = '';
        if (item.isNew) {
            badgeHtml = '<span class="product-badge product-badge--new">NEW</span>';
        } else if (item.hot) {
            badgeHtml = '<span class="product-badge">HOT</span>';
        }

        // 价格为 0 时展示“免费”
        const priceHtml = item.price > 0
            ? `<span class="product-card__price"><small>¥</small>${item.price}</span>
               <span class="product-card__unit">/ ${item.unit}</span>`
            : `<span class="product-card__price product-card__price--free">免费</span>
               <span class="product-card__unit">/ ${item.unit}</span>`;

        return `
            <article class="product-card"
                     data-name="${item.name}"
                     data-price="${item.price}"
                     data-unit="${item.unit}"
                     data-image="${item.image}"
                     data-is-new="${item.isNew ? 1 : 0}"
                     data-is-hot="${item.hot ? 1 : 0}"
                     data-cat="${item.cat}"
                     data-keyword="${item.name} ${item.desc} ${item.tags.join(' ')}">
                <div class="product-card__img">
                    <img src="${item.image}" alt="${item.name}" loading="lazy" width="800" height="520"
                         onerror="this.onerror=null;this.src='${FALLBACK_IMG}'">
                    ${badgeHtml}
                </div>
                <div class="product-card__body">
                    <h3 class="product-card__title">${item.name}</h3>
                    <p class="product-card__desc">${item.desc}</p>
                    <div class="product-card__meta">${priceHtml}</div>
                </div>
                <div class="product-card__footer">
                    <div class="product-card__tags">${tagsHtml}</div>
                    <button class="product-card__add" aria-label="加入购物车 ${item.name}">+</button>
                </div>
            </article>
        `;
    };

    const renderCards = (container, list) => {
        container.innerHTML = list.map(buildCard).join('');

        // 卡片依次淡入上浮（JS 设置 animation-delay，与 CSS keyframes 配合）
        container.querySelectorAll('.product-card').forEach((item, index) => {
            item.style.animationDelay = `${index * 0.1}s`;
        });
    };

    renderCards(spotsGrid, spotsData);
    renderCards(foodsGrid, foodsData);

    // ========== 3. 轮播图（自动播放 + 文案联动） ==========
    const slides = document.querySelectorAll('.banner__slide');
    const dots = document.querySelectorAll('.dot');
    const prevBtn = document.querySelector('.banner__btn--prev');
    const nextBtn = document.querySelector('.banner__btn--next');
    const banner = document.querySelector('.banner');
    const bannerContent = document.querySelector('.banner__content');
    const bannerTitle = document.getElementById('bannerTitle');
    const bannerSubtitle = document.getElementById('bannerSubtitle');

    let currentSlide = 0;
    const slideCount = slides.length;
    let timer = null;

    // 切换时同步更新标题 / 副标题，并重放淡入动画
    const syncCopy = (index) => {
        const slide = slides[index];
        if (!slide) return;
        bannerTitle.textContent = slide.dataset.title || '';
        bannerSubtitle.textContent = slide.dataset.subtitle || '';

        bannerContent.classList.remove('banner__content--fade');
        void bannerContent.offsetWidth; // 强制重排，让动画可以重复触发
        bannerContent.classList.add('banner__content--fade');
    };

    function showSlide(index) {
        slides.forEach((slide, i) => {
            slide.classList.toggle('banner__slide--active', i === index);
        });
        dots.forEach((dot, i) => {
            dot.classList.toggle('dot--active', i === index);
        });
        syncCopy(index);
    }

    function nextSlide() {
        currentSlide = (currentSlide + 1) % slideCount;
        showSlide(currentSlide);
    }

    function prevSlide() {
        currentSlide = (currentSlide - 1 + slideCount) % slideCount;
        showSlide(currentSlide);
    }

    function startAutoPlay() {
        stopAutoPlay();
        timer = setInterval(nextSlide, 4000);
    }

    function stopAutoPlay() {
        if (timer) clearInterval(timer);
        timer = null;
    }

    if (slideCount > 0) {
        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                nextSlide();
                startAutoPlay();
            });
        }
        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                prevSlide();
                startAutoPlay();
            });
        }

        dots.forEach((dot, idx) => {
            dot.addEventListener('click', () => {
                currentSlide = idx;
                showSlide(currentSlide);
                startAutoPlay();
            });
        });

        // 鼠标悬停暂停，移出恢复，减少用户阅读时的干扰
        banner.addEventListener('mouseenter', stopAutoPlay);
        banner.addEventListener('mouseleave', startAutoPlay);

        // 页面切到后台时暂停定时器，切回时恢复
        document.addEventListener('visibilitychange', () => {
            document.hidden ? stopAutoPlay() : startAutoPlay();
        });

        startAutoPlay();
    }

    // ========== 4. 分类筛选 + 关键词搜索 ==========
    const filterLinks = document.querySelectorAll('.category-link');
    const searchInput = document.getElementById('site-search');
    let activeFilter = 'all';
    let keyword = '';

    // 依据 data-* 属性决定卡片显隐，并在无结果时给出空状态提示
    const applyFilter = () => {
        [spotsGrid, foodsGrid].forEach((grid) => {
            const cards = grid.querySelectorAll('.product-card');
            let visibleCount = 0;

            cards.forEach((card) => {
                const isNew = card.dataset.isNew === '1';
                const isHot = card.dataset.isHot === '1';
                const cat = card.dataset.cat;
                const text = (card.dataset.keyword || '').toLowerCase();

                let matchFilter = true;
                if (activeFilter === 'new') matchFilter = isNew;
                else if (activeFilter === 'hot') matchFilter = isHot;
                else if (activeFilter === 'goods') matchFilter = cat === 'goods';
                else if (activeFilter === 'life') matchFilter = cat === 'life';

                const matchKeyword = !keyword || text.includes(keyword);
                const show = matchFilter && matchKeyword;

                card.style.display = show ? '' : 'none';
                if (show) visibleCount += 1;
            });

            // 空状态占位
            let emptyEl = grid.querySelector('.product-grid__empty');
            if (visibleCount === 0) {
                if (!emptyEl) {
                    emptyEl = document.createElement('p');
                    emptyEl.className = 'product-grid__empty';
                    grid.appendChild(emptyEl);
                }
                emptyEl.textContent = keyword
                    ? `没有找到与「${keyword}」相关的商品，换个关键词试试`
                    : '该分类下暂无商品，看看其他分类吧';
            } else if (emptyEl) {
                emptyEl.remove();
            }
        });
    };

    filterLinks.forEach((link) => {
        link.addEventListener('click', () => {
            activeFilter = link.dataset.filter;

            filterLinks.forEach((item) => {
                item.classList.toggle('category-link--active', item === link);
            });

            applyFilter();
        });
    });

    if (searchInput) {
        searchInput.addEventListener('input', () => {
            keyword = searchInput.value.trim().toLowerCase();

            // 搜索时自动回到“全部”，避免分类与关键词互相限制导致空结果
            if (keyword && activeFilter !== 'all') {
                activeFilter = 'all';
                filterLinks.forEach((item) => {
                    item.classList.toggle('category-link--active', item.dataset.filter === 'all');
                });
            }

            applyFilter();
        });
    }

    // 搜索按钮点击：把输入框内容作为关键词过滤（回车同样生效）
    const searchBtn = document.querySelector('.search__btn');
    if (searchBtn && searchInput) {
        searchBtn.addEventListener('click', () => {
            keyword = searchInput.value.trim().toLowerCase();
            applyFilter();

            // 滚动到第一个有结果的区块：商品区优先，其次美食区
            const hasVisibleCard = (grid) =>
                Array.from(grid.querySelectorAll('.product-card'))
                    .some((card) => card.style.display !== 'none');

            const target = hasVisibleCard(spotsGrid) ? spotsGrid : foodsGrid;
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });

        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                searchBtn.click();
            }
        });
    }

    // ========== 5. 购物车：写入 localStorage，与 cart.html 共用同一份数据 ==========
    const CART_KEY = 'gf_cart_v1';
    const cartBadge = document.getElementById('cartBadge');
    const toast = document.getElementById('toast');
    let toastTimer = null;

    const readCart = () => {
        try {
            const arr = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
            return Array.isArray(arr) ? arr : [];
        } catch (err) {
            return [];
        }
    };

    // 角标显示的是“件数”（数量求和），不是条目数
    const updateCartBadge = () => {
        const count = readCart().reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
        cartBadge.textContent = count > 99 ? '99+' : count;
        cartBadge.dataset.count = count;

        // 数量变化时做一个弹跳动画
        cartBadge.classList.remove('nav__cart-badge--pop');
        void cartBadge.offsetWidth;
        cartBadge.classList.add('nav__cart-badge--pop');
    };

    // 初始化：角标数量为 0 时由 CSS 隐藏
    updateCartBadge();

    const showToast = (text) => {
        if (!toast) return;
        toast.textContent = text;
        toast.classList.add('toast--show');

        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toast.classList.remove('toast--show');
        }, 1800);
    };

    const addToCart = (data) => {
        const list = readCart();
        const exist = list.find((item) => item.name === data.name);
        if (exist) {
            exist.qty = Math.min(99, (Number(exist.qty) || 0) + 1);
        } else {
            list.push({
                name: data.name,
                price: Number(data.price) || 0,
                unit: data.unit || '件',
                image: data.image || '',
                qty: 1
            });
        }
        localStorage.setItem(CART_KEY, JSON.stringify(list));
        updateCartBadge();
    };

    // 事件委托：统一处理所有卡片上的“+”按钮，从卡片 data-* 读出商品写入购物车
    document.addEventListener('click', (e) => {
        const btn = e.target.closest('.product-card__add');
        if (!btn) return;
        const card = btn.closest('.product-card');
        if (!card) return;

        addToCart({
            name: card.dataset.name,
            price: card.dataset.price,
            unit: card.dataset.unit,
            image: card.dataset.image
        });

        // 按钮反馈：+ 号短暂变成 ✓
        btn.textContent = '✓';
        btn.classList.add('product-card__add--added');
        setTimeout(() => {
            btn.textContent = '+';
            btn.classList.remove('product-card__add--added');
        }, 1200);

        showToast(`已将「${card.dataset.name}」加入购物车`);
    });

    // ========== 6. 页脚二维码图案（Canvas 绘制，仅作视觉示意） ==========
    const qrBox = document.getElementById('qrcodeBox');
    if (qrBox) {
        const dpr = window.devicePixelRatio || 1;
        const size = 120;
        const cells = 25;

        const canvas = document.createElement('canvas');
        canvas.width = size * dpr;
        canvas.height = size * dpr;
        canvas.style.width = '100%';
        canvas.style.height = '100%';

        const ctx = canvas.getContext('2d');
        ctx.scale(dpr, dpr);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, size, size);

        const cell = size / cells;
        const gap = cells - 8; // 中心 logo 留白区域起点

        // 模拟二维码噪点模块（避开三个定位角与中心 logo 区）
        ctx.fillStyle = '#008B74';
        for (let r = 0; r < cells; r++) {
            for (let c = 0; c < cells; c++) {
                const inFinder = (r < 8 && c < 8) || (r < 8 && c > gap) || (r > gap && c < 8);
                const inLogo = r >= 9 && r <= 15 && c >= 9 && c <= 15;
                if (inFinder || inLogo) continue;
                if (Math.random() > 0.55) {
                    ctx.fillRect(c * cell, r * cell, cell, cell);
                }
            }
        }

        // 三个定位角（外框 + 内白 + 中心实心）
        const drawFinder = (top, left) => {
            ctx.fillStyle = '#008B74';
            ctx.fillRect(left * cell, top * cell, 7 * cell, 7 * cell);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect((left + 1) * cell, (top + 1) * cell, 5 * cell, 5 * cell);
            ctx.fillStyle = '#008B74';
            ctx.fillRect((left + 2) * cell, (top + 2) * cell, 3 * cell, 3 * cell);
        };
        drawFinder(0, 0);
        drawFinder(0, cells - 7);
        drawFinder(cells - 7, 0);

        qrBox.insertBefore(canvas, qrBox.firstChild);
    }

    // ========== 7. 滚动相关：导航阴影 + 返回顶部 ==========
    const header = document.getElementById('header');
    const backToTop = document.getElementById('backToTop');

    const onScroll = () => {
        const y = window.scrollY || window.pageYOffset;
        header.classList.toggle('header--scrolled', y > 10);
        backToTop.classList.toggle('back-to-top--show', y > 600);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
});
