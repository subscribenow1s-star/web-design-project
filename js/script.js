
// Lotus Coffee - 後期Webデザイン課題
// HTMLとCSSの既存コードは変更しない。

document.addEventListener('DOMContentLoaded', function () {
    // 追加機能専用のスタイル（style.cssは変更しない）
    const style = document.createElement('style');
    style.textContent = `
        .welcome.lotus-slideshow {
            background-position: center;
            background-size: cover;
            background-repeat: no-repeat;
            color: white;
        }
        .lotus-slideshow h2 { color: white; }
        .lotus-slide-controls {
            display: flex; justify-content: center; align-items: center;
            flex-wrap: wrap; gap: 10px; margin-top: 20px;
        }
        .lotus-slide-controls button { padding: 6px 12px; }
        .lotus-zoomable { cursor: zoom-in; }
        .lotus-lightbox {
            border: 0; padding: 0; background: transparent;
            max-width: 92vw; max-height: 92vh; overflow: visible;
            text-align: center; color: white;
        }
        .lotus-lightbox::backdrop { background: rgba(0,0,0,.85); }
        .lotus-lightbox img {
            display: block; width: 900px; height: auto;
            max-width: 88vw; max-height: 76vh; object-fit: contain;
            border-radius: 10px;
        }
        .lotus-lightbox button { margin-bottom: 8px; }
        .lotus-quiz { max-width: 700px; margin: auto; }
        .lotus-question {
            background: white; border: 1px solid #d7ccc8;
            border-radius: 10px; padding: 20px; margin: 0 0 20px;
            box-shadow: 2px 2px 8px #ccc;
        }
        .lotus-question legend { color: #5d4037; font-weight: bold; }
        .lotus-question label { display: block; margin: 10px 0; }
        .lotus-question select, .lotus-question input[type="number"] {
            padding: 10px; border: 1px solid #d7ccc8;
            border-radius: 5px; font-size: 16px; max-width: 100%;
        }
        .lotus-quiz-result { font-weight: bold; color: #5d4037; }
        .lotus-quiz-actions { display: flex; gap: 10px; flex-wrap: wrap; }
    `;
    document.head.appendChild(style);

    // ナビゲーションにクイズを追加する。
    const nav = document.querySelector('header nav ul');
    if (nav && !nav.querySelector('a[href="quiz.html"]')) {
        const li = document.createElement('li');
        const link = document.createElement('a');
        link.href = 'quiz.html';
        link.textContent = 'クイズ';
        li.appendChild(link);
        nav.appendChild(li);
    }

    // ③ クイズページ（ラジオボタン、セレクトボックス、入力フォーム）
    const form = document.getElementById('lotus-quiz-form');
    if (form) {
        const result1 = document.getElementById('lotus-result1');
        const result2 = document.getElementById('lotus-result2');
        const result3 = document.getElementById('lotus-result3');
        const score = document.getElementById('lotus-score');
        form.addEventListener('submit', function (event) {
            event.preventDefault();
            const correct1 = form.elements.q1.value === 'a';
            const correct2 = form.elements.q2.value === '450';
            const correct3 = form.elements.q3.valueAsNumber === 8;
            result1.textContent = correct1 ? '正解です！' : '不正解です。正解：エスプレッソとミルク';
            result2.textContent = correct2 ? '正解です！' : '不正解です。正解：450円';
            result3.textContent = correct3 ? '正解です！' : '不正解です。正解：午前8時';
            result3.style.color = correct3 ? '#2e7d32' : '#b71c1c';
            result1.style.color = correct1 ? '#2e7d32' : '#b71c1c';
            result2.style.color = correct2 ? '#2e7d32' : '#b71c1c';
            score.textContent = '結果：3問中' + (Number(correct1) + Number(correct2) + Number(correct3)) + '問正解！';
        });
        function clearResults() {
            result1.textContent = '';
            result2.textContent = '';
            result3.textContent = '';
            score.textContent = '';
        }
        form.addEventListener('reset', clearResults);
        form.addEventListener('change', clearResults);
        return;
    }

    // ① トップページのスライドショー
    const welcome = document.querySelector('.welcome');
    if (welcome) {
        const photos = [
            'image/coffeeshop2.jpg',
            'image/cafeinterior2.jpg',
            'image/outdoorcafe2.jpg'
        ];
        photos.forEach(function (src) { const img = new Image(); img.src = src; });
        welcome.classList.add('lotus-slideshow');
        const controls = document.createElement('div');
        controls.className = 'lotus-slide-controls';
        controls.innerHTML = `
            <button type="button" aria-label="前の画像">❮</button>
            <span aria-label="画像番号"></span>
            <button type="button" aria-label="次の画像">❯</button>
            <button type="button">一時停止</button>`;
        welcome.appendChild(controls);
        const buttons = controls.querySelectorAll('button');
        const counter = controls.querySelector('span');
        let current = 0;
        let timer = null;
        function showSlide(index) {
            current = (index + photos.length) % photos.length;
            welcome.style.backgroundImage = 'linear-gradient(rgba(0,0,0,.60), rgba(0,0,0,.60)), url("' + photos[current] + '")';
            counter.textContent = (current + 1) + ' / ' + photos.length;
        }
        function stopSlides() {
            clearInterval(timer);
            timer = null;
            buttons[2].textContent = '再生';
        }
        function startSlides() {
            clearInterval(timer);
            timer = setInterval(function () { showSlide(current + 1); }, 4000);
            buttons[2].textContent = '一時停止';
        }
        buttons[0].addEventListener('click', function () {
            showSlide(current - 1);
            if (timer !== null) startSlides();
        });
        buttons[1].addEventListener('click', function () {
            showSlide(current + 1);
            if (timer !== null) startSlides();
        });
        buttons[2].addEventListener('click', function () {
            if (timer === null) startSlides(); else stopSlides();
        });
        showSlide(0);
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) stopSlides();
        else startSlides();
    }

    // ② 画像の拡大表示（ホーム・メニュー・ギャラリー）
    const images = document.querySelectorAll('.coffee-card img, .menu-card img, .gallery-item img');
    if (images.length > 0) {
        const dialog = document.createElement('dialog');
        dialog.className = 'lotus-lightbox';
        dialog.setAttribute('aria-label', '画像の拡大表示');
        dialog.innerHTML = '<button type="button">× 閉じる</button><img alt="">';
        document.body.appendChild(dialog);
        const largeImage = dialog.querySelector('img');
        const closeButton = dialog.querySelector('button');
        let lastImage = null;
        function openImage(img) {
            lastImage = img;
            largeImage.src = img.currentSrc || img.src;
            largeImage.alt = img.alt;
            dialog.showModal();
        }
        images.forEach(function (img) {
            img.classList.add('lotus-zoomable');
            img.tabIndex = 0;
            img.setAttribute('role', 'button');
            img.setAttribute('aria-label', (img.alt || '画像') + 'を拡大する');
            img.addEventListener('click', function () { openImage(img); });
            img.addEventListener('keydown', function (event) {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    openImage(img);
                }
            });
        });
        closeButton.addEventListener('click', function () { dialog.close(); });
        dialog.addEventListener('click', function (event) {
            if (event.target === dialog) dialog.close();
        });
        dialog.addEventListener('close', function () {
            if (lastImage) lastImage.focus();
        });
    }
});
// ④ 注文機能
document.addEventListener('DOMContentLoaded', function () {

    const orderButtons = document.querySelectorAll(
        '.coffee-card button, .menu-card button'
    );

    orderButtons.forEach(function (button) {

        button.addEventListener('click', function () {

            const card = button.parentElement;

            const name = card.querySelector('h3').textContent;

            const price = card.querySelector('.price').textContent;

            const order = confirm(
                name + '（' + price + '）\n注文しますか？'
            );

            if (order) {
                alert(
                    'ご注文ありがとうございます！\n'
                    + name + '：' + price
                );
            }
        });
    });
});
// ⑤ お問い合わせ送信機能
document.addEventListener('DOMContentLoaded', function () {

    const contactForm = document.querySelector(
        '.contact-form form'
    );

    if (contactForm) {

        contactForm.addEventListener('submit', function (event) {

            event.preventDefault();

            const name = document.getElementById('name').value.trim();
            const email = document.getElementById('email').value.trim();
            const phone = document.getElementById('phone').value.trim();
            const message = document.getElementById('message').value.trim();

            if (!name || !email || !phone || !message) {

                alert('すべての項目を入力してください。');

                return;
            }

            const send = confirm(
                'メッセージを送信しますか？'
            );

            if (send) {

                alert(
                    name + '様\n'
                    + 'お問い合わせありがとうございます！\n'
                    + '送信が完了しました。'
                );

                contactForm.reset();
            }
        });
    }
});
// ⑥ レスポンシブデザイン
const responsive = document.createElement('style');

responsive.textContent = `
    @media screen and (max-width: 768px) {

        header {
            flex-direction: column;
            padding: 15px;
            gap: 15px;
        }

        header h1 {
            font-size: 28px;
            text-align: center;
        }

        nav ul {
            flex-wrap: wrap;
            justify-content: center;
            gap: 10px 15px;
        }

        nav a {
            font-size: 14px;
            white-space: nowrap;
        }

        .welcome {
            padding: 40px 15px;
        }

        .coffee-card,
        .menu-card {
            width: 85%;
        }

        .gallery-item {
            width: 40%;
        }

        .gallery-item img {
            height: 140px;
        }

        .about-us {
            flex-direction: column;
            gap: 20px;
        }

        .about-image,
        .story {
            width: 100%;
            box-sizing: border-box;
        }

        .contact-info {
            flex-direction: column;
            align-items: center;
            text-align: center;
            overflow-wrap: anywhere;
        }

        .contact-form {
            width: 100%;
            box-sizing: border-box;
        }

        .why-us ul {
            width: 85%;
            box-sizing: border-box;
        }

        .lotus-question {
            min-width: 0;
        }
    }
`;

document.head.appendChild(responsive);