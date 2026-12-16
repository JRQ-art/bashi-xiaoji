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

    // ========== 1.1 详情弹层文案（按名称索引，与上面的数据一一对应） ==========
    // 卡片列表只放一句话短描述；点开后需要更具体的信息，因此单独维护一份详情表
    const detailInfo = {
        '宽窄巷子': {
            detail: '三条清代街巷并排：宽巷子看院落门头，窄巷子吃茶点小食，井巷子看砖墙浮雕。傍晚灯亮之后人最多，想拍空镜要赶早。',
            specs: ['开放：全天（店铺各有营业时间）', '建议游览：1.5–2 小时', '位置：青羊区长顺上街']
        },
        '大熊猫繁殖研究基地': {
            detail: '早上 8 点到 10 点熊猫最活跃，太阳产房与月亮产房是必看的两处。园区依山而建，走完全程约两小时，穿舒适的鞋。',
            specs: ['开放：07:30–18:00', '建议游览：3 小时', '位置：成华区熊猫大道 1375 号']
        },
        '锦里古街': {
            detail: '紧邻武侯祠的一段仿古街，夜里红灯笼全亮最好看。三大炮、糖油果子都是沿街现做，趁热吃。',
            specs: ['开放：全天（店铺 10:00–22:00）', '建议游览：1–1.5 小时', '位置：武侯区武侯祠大街 231 号']
        },
        '武侯祠博物馆': {
            detail: '君臣合祀的祠庙，红墙夹道是最热门的机位。三国迷可以留足半天，碑廊与惠陵别错过。',
            specs: ['开放：08:00–20:00（夏季）', '建议游览：2 小时', '门票：50 元']
        },
        '人民公园': {
            detail: '鹤鸣茶社的竹椅配盖碗茶，是老成都的标准动作；采耳师傅会端着工具巡场，想试可以招手。',
            specs: ['开放：06:30–22:00', '建议停留：1 小时起', '位置：青羊区少城路 12 号']
        },
        '杜甫草堂': {
            detail: '茅屋故居、竹林与荷池连成一片，雨天反而更出片。从正门进、南门出，动线最顺。',
            specs: ['开放：08:00–18:30', '建议游览：2 小时', '门票：50 元']
        },
        '东郊记忆': {
            detail: '红光电子管厂旧址改造，红砖厂房、绿皮火车与老烟囱都保留着。展览和 livehouse 常年有活动，去前可查排期。',
            specs: ['开放：全天（场馆按展期）', '建议游览：2 小时', '位置：成华区建设南支路 4 号']
        },
        '春熙路': {
            detail: '成都最热闹的商圈，IFS 楼顶的爬墙熊猫是固定打卡点。夜里灯带全开，适合散步与拍照。',
            specs: ['开放：全天', '建议游览：1–2 小时', '交通：地铁 2 / 3 号线春熙路站']
        },
        '文殊院': {
            detail: '闹市里的清代禅院，香火与茶香混在一起。院外一条街的甜水面与素斋都值得一试。',
            specs: ['开放：08:00–17:00', '建议游览：1 小时', '门票：免费']
        },
        '青羊宫': {
            detail: '成都现存最古老的道观，三清殿前的铜羊被摸得发亮。院中古树成荫，适合慢慢走。',
            specs: ['开放：08:00–18:00', '建议游览：1 小时', '门票：10 元']
        },
        '担担面': {
            detail: '面条细而筋道，碗底是红油、芽菜、花生碎与肉臊。上桌先拌，把底下的调料翻上来才够味。',
            specs: ['口味：麻辣鲜香', '分量：一人食', '吃法：拌均匀再吃']
        },
        '龙抄手': {
            detail: '皮薄如纸，清汤用鸡与猪骨吊味，蛋皮丝和葱花提香。配一碟红油，一清一辣刚好。',
            specs: ['口味：咸鲜清淡', '分量：一碗十只', '搭配：红油味碟']
        },
        '赵先生牛肉饼': {
            detail: '现烤锅盔夹牛肉馅，外层酥到掉渣，咬开有肉汁。出炉即食最佳，放凉会软。',
            specs: ['口味：酥脆咸香', '分量：一个管饱', '提示：趁热吃']
        },
        '灯影牛肉': {
            detail: '牛肉片薄到透光，麻辣里带回甜，是老成都的伴手礼。开封后建议冷藏，尽快吃完。',
            specs: ['口味：麻辣回甜', '规格：袋装约 200g', '保存：阴凉干燥']
        },
        '甜皮鸭': {
            detail: '先卤后炸再刷糖，皮脆肉嫩，甜咸之间有一层薄薄的糖壳。冷吃热吃都行，当天吃完最好。',
            specs: ['口味：咸甜', '规格：半只', '提示：当天食用']
        },
        '老成都火锅': {
            detail: '牛油九宫格，中间格滚、四角格温。毛肚七上八下，鸭肠十秒起锅，黄喉脆得响。',
            specs: ['口味：牛油麻辣', '人均：约 128 元', '必点：毛肚、鸭肠、黄喉']
        },
        '串串香': {
            detail: '签子论根算，吃完数签结账。干碟是辣椒面加花生碎，蘸着吃更香，最后来一碗冰粉收尾。',
            specs: ['口味：麻辣', '人均：约 68 元', '吃法：蘸干碟']
        },
        '三大炮': {
            detail: '糯米团摔在铜盘上“当当当”三声，裹黄豆粉、淋红糖。名字就是这么来的，现做现吃。',
            specs: ['口味：软糯香甜', '分量：一份三个', '提示：现做现吃']
        },
        '钟水饺': {
            detail: '全肉馅不放菜，淋复制红油与蒜泥，甜辣交织。配一碗清汤，解辣又暖胃。',
            specs: ['口味：甜辣', '分量：一碗十只', '搭配：清汤']
        },
        '藕香斋素菜': {
            detail: '以素仿荤的川菜做法，形似而味清。素烧白、素回锅是招牌，2–3 人点三四道刚好。',
            specs: ['口味：清鲜', '分量：2–3 人', '推荐：素烧白、素回锅']
        }
    };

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
                     role="button"
                     tabindex="0"
                     aria-label="查看 ${item.name} 详情"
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
    // 其余区域点击则打开详情弹层（不新增页面，靠 JS 控制显隐）
    document.addEventListener('click', (e) => {
        const addBtn = e.target.closest('.product-card__add');
        if (addBtn) {
            const card = addBtn.closest('.product-card');
            if (!card) return;

            addToCart({
                name: card.dataset.name,
                price: card.dataset.price,
                unit: card.dataset.unit,
                image: card.dataset.image
            });

            // 按钮反馈：+ 号短暂变成 ✓
            addBtn.textContent = '✓';
            addBtn.classList.add('product-card__add--added');
            setTimeout(() => {
                addBtn.textContent = '+';
                addBtn.classList.remove('product-card__add--added');
            }, 1200);

            showToast(`已将「${card.dataset.name}」加入购物车`);
            return;
        }

        const card = e.target.closest('.product-card');
        if (card) openDetail(card.dataset.name);
    });

    // 键盘可达：卡片聚焦后回车 / 空格等同点击
    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        const card = e.target.closest && e.target.closest('.product-card');
        if (!card || e.target.closest('.product-card__add')) return;
        e.preventDefault();
        openDetail(card.dataset.name);
    });

    // ========== 5.1 商品详情弹层 ==========
    const detailModal = document.getElementById('detailModal');
    const detailImg = document.getElementById('detailImg');
    const detailTitle = document.getElementById('detailTitle');
    const detailDesc = document.getElementById('detailDesc');
    const detailTags = document.getElementById('detailTags');
    const detailSpecs = document.getElementById('detailSpecs');
    const detailPrice = document.getElementById('detailPrice');
    const detailQty = document.getElementById('detailQty');
    const detailAdd = document.getElementById('detailAdd');
    const detailClose = document.getElementById('detailClose');
    let detailCurrent = null; // 当前打开的商品信息
    let lastTrigger = null;   // 关闭后把焦点还回被点的那张卡片

    function openDetail(name) {
        if (!detailModal) return;
        const card = Array.from(document.querySelectorAll('.product-card'))
            .find((el) => el.dataset.name === name);
        if (!card) return;

        const info = detailInfo[name] || {};
        const price = Number(card.dataset.price) || 0;
        const unit = card.dataset.unit || '件';

        detailCurrent = {
            name,
            price,
            unit,
            image: card.dataset.image,
            qty: 1
        };

        detailImg.src = card.dataset.image;
        detailImg.alt = name;
        detailTitle.textContent = name;
        detailDesc.textContent = info.detail || (card.querySelector('.product-card__desc') || {}).textContent || '';
        detailTags.innerHTML = Array.from(card.querySelectorAll('.product-card__tag'))
            .map((tag) => `<span>${tag.textContent}</span>`)
            .join('');
        detailSpecs.innerHTML = (info.specs || [])
            .map((spec) => `<li>${spec}</li>`)
            .join('');
        detailPrice.innerHTML = price > 0
            ? `<small>¥</small>${price}<span>/ ${unit}</span>`
            : '<span class="detail-modal__free">免费</span>';
        detailQty.value = 1;

        lastTrigger = card;
        detailModal.hidden = false;
        document.body.style.overflow = 'hidden'; // 打开时锁住背景滚动
        // 焦点移入弹层（面板自身），保证键盘用户不会跑到背后的页面里
        const panel = detailModal.querySelector('.detail-modal__panel');
        if (panel) panel.focus();
    }

    function closeDetail() {
        if (!detailModal || detailModal.hidden) return;
        detailModal.hidden = true;
        document.body.style.overflow = '';
        detailCurrent = null;
        if (lastTrigger) {
            lastTrigger.focus();
            lastTrigger = null;
        }
    }

    if (detailModal) {
        if (detailClose) detailClose.addEventListener('click', closeDetail);
        detailModal.addEventListener('click', (e) => {
            if (e.target.hasAttribute('data-detail-close')) closeDetail();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeDetail();
        });

        // 数量步进：1–99 之间
        detailModal.querySelectorAll('.qty__btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                const step = Number(btn.dataset.step) || 0;
                const next = Math.min(99, Math.max(1, (Number(detailQty.value) || 1) + step));
                detailQty.value = next;
            });
        });
        detailQty.addEventListener('change', () => {
            detailQty.value = Math.min(99, Math.max(1, Number(detailQty.value) || 1));
        });

        if (detailAdd) {
            detailAdd.addEventListener('click', () => {
                if (!detailCurrent) return;
                const qty = Math.min(99, Math.max(1, Number(detailQty.value) || 1));
                for (let i = 0; i < qty; i++) {
                    addToCart({
                        name: detailCurrent.name,
                        price: detailCurrent.price,
                        unit: detailCurrent.unit,
                        image: detailCurrent.image
                    });
                }
                showToast(`已将 ${qty} 件「${detailCurrent.name}」加入购物车`);
                closeDetail();
            });
        }
    }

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
