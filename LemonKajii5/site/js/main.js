// ===== Бургер-меню =====
const burger = document.querySelector('.burger');
const nav = document.querySelector('.nav');

function openMenu() {
    nav.classList.add('nav--open');
    burger.classList.add('burger--active');
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'Закрыть меню');
    document.body.classList.add('no-scroll');
}

function closeMenu() {
    nav.classList.remove('nav--open');
    burger.classList.remove('burger--active');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Открыть меню');
    document.body.classList.remove('no-scroll');
}

if (burger && nav) {
    // Нажатие на бургер: открыть или закрыть
    burger.addEventListener('click', () => {
        if (nav.classList.contains('nav--open')) {
            closeMenu();
        } else {
            openMenu();
        }
    });

    // Нажали на ссылку в меню: меню закрывается
    nav.querySelectorAll('.nav__link').forEach((link) => {
        link.addEventListener('click', closeMenu);
    });

    // Клавиша Esc закрывает меню
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') closeMenu();
    });

    // Экран стал шире 768 px — закрываем меню
    const desktopQuery = window.matchMedia('(min-width: 768px)');
    const handleDesktopChange = (event) => {
        if (event.matches) closeMenu();
    };

    if (desktopQuery.addEventListener) {
        desktopQuery.addEventListener('change', handleDesktopChange);
    } else if (desktopQuery.addListener) {
        desktopQuery.addListener(handleDesktopChange);
    }

    // Свайп вправо закрывает меню
    let startX = 0;

    nav.addEventListener('touchstart', (event) => {
        startX = event.touches[0].clientX;
    }, { passive: true });

    nav.addEventListener('touchend', (event) => {
        const endX = event.changedTouches[0].clientX;
        if (endX - startX > 80) closeMenu();
    }, { passive: true });
}

// ===== Кнопка «Наверх» =====
const backToTop = document.querySelector('#backToTop');

if (backToTop) {
    window.addEventListener('scroll', () => {
        backToTop.classList.toggle('visible', window.scrollY > 500);
    });

    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// ===== Слайдер отзывов =====
const track = document.querySelector('.reviews__track');

// Слайдер есть только на главной, поэтому сначала проверяем, что он найден
if (track) {
    const GAP = 16;
    const dotsBox = document.querySelector('.reviews__dots');

    // Шаг прокрутки: ширина карточки + промежуток
    const getStep = () => track.querySelector('.review').offsetWidth + GAP;

    document.querySelectorAll('.slider-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            track.scrollBy({ left: getStep() * Number(btn.dataset.dir) });
        });
    });

    // Точки-индикаторы: сколько «страниц» умеет листать слайдер
    function updateDots() {
        const current = Math.round(track.scrollLeft / getStep());
        dotsBox.querySelectorAll('.reviews__dot').forEach((dot, i) => {
            dot.classList.toggle('reviews__dot--active', i === current);
        });
    }

    function buildDots() {
        const pages = Math.max(1, Math.round((track.scrollWidth - track.clientWidth) / getStep()) + 1);
        dotsBox.innerHTML = '';

        for (let i = 0; i < pages; i++) {
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = 'reviews__dot';
            dot.setAttribute('aria-label', 'Отзыв ' + (i + 1));
            dot.addEventListener('click', () => track.scrollTo({ left: i * getStep() }));
            dotsBox.appendChild(dot);
        }
        updateDots();
    }

    if (dotsBox) {
        track.addEventListener('scroll', updateDots);
        window.addEventListener('resize', buildDots);
        buildDots();
    }
}

// ===== Модальные окна =====
document.querySelectorAll('[data-open-dialog]').forEach((btn) => {
    const dialog = document.getElementById(btn.dataset.openDialog);
    if (!dialog) return;

    btn.addEventListener('click', () => dialog.showModal());
});

// Нажали на затемнённый фон вокруг окна — окно закрывается
document.querySelectorAll('.dialog').forEach((dialog) => {
    dialog.addEventListener('click', (event) => {
        if (event.target === dialog) dialog.close();
    });
});

// Фото товара на странице «Меню»: одно окно, данные берём из кнопки
const productDialog = document.getElementById('product-dialog');

if (productDialog) {
    const dialogImg = productDialog.querySelector('.dialog__img');
    const dialogTitle = productDialog.querySelector('#product-title');
    const dialogText = productDialog.querySelector('#product-text');

    document.querySelectorAll('[data-product-title]').forEach((btn) => {
        btn.addEventListener('click', () => {
            dialogImg.src = btn.dataset.productImg;
            dialogImg.alt = btn.dataset.productTitle;
            dialogTitle.textContent = btn.dataset.productTitle;
            dialogText.textContent = btn.dataset.productText;
            productDialog.showModal();
        });
    });
}

// ===== Формы: проверка и сообщение об успехе =====
function setupForm(form) {
    const success = form.querySelector('.form__success');

    form.addEventListener('submit', (event) => {
        event.preventDefault(); // не перезагружаем страницу
        form.classList.add('form--checked');

        if (!form.checkValidity()) {
            // Ставим курсор в первое поле с ошибкой
            form.querySelector(':invalid').focus();
            return;
        }

        if (success) success.hidden = false;
        form.reset();
        form.classList.remove('form--checked');
    });

    // Начали печатать снова — старое сообщение об успехе убираем
    form.addEventListener('input', () => {
        if (success) success.hidden = true;
    });
}

// Форма бронирования (страница «Контакты»)
const bookingForm = document.getElementById('booking-form');

if (bookingForm) {
    setupForm(bookingForm);

    // Нельзя выбрать дату раньше сегодняшней (по местному времени)
    const dateInput = bookingForm.querySelector('#date');
    const today = new Date();
    today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
    if (dateInput) dateInput.min = today.toISOString().split('T')[0];

    // Счётчик символов в пожеланиях
    const comment = bookingForm.querySelector('#comment');
    const counter = bookingForm.querySelector('#comment-counter');

    if (comment && counter) {
        comment.addEventListener('input', () => {
            counter.textContent = comment.value.length + ' / ' + comment.maxLength;
        });

        bookingForm.addEventListener('reset', () => {
            counter.textContent = '0 / ' + comment.maxLength;
        });
    }

    // В пустое поле телефона по нажатию подставляем +7
    const phone = bookingForm.querySelector('#phone');

    if (phone) {
        phone.addEventListener('focus', () => {
            if (phone.value === '') phone.value = '+7 ';
        });

        phone.addEventListener('blur', () => {
            if (phone.value.trim() === '+7') phone.value = '';
        });
    }
}

// Подписка на главной
const subscribeForm = document.getElementById('subscribe-form');

if (subscribeForm) {
    setupForm(subscribeForm);
}


/* ===== Видео: лёгкий файл на телефонах ===== */
const responsiveVideo = document.querySelector('.video');

if (responsiveVideo) {
    const videoSource = responsiveVideo.querySelector('source[data-desktop][data-mobile]');

    if (videoSource) {
        const mobileVideoQuery = window.matchMedia('(max-width: 767px)');

        function setVideoSource() {
            const nextSource = mobileVideoQuery.matches
                ? videoSource.dataset.mobile
                : videoSource.dataset.desktop;

            if (videoSource.getAttribute('src') !== nextSource) {
                videoSource.src = nextSource;
                responsiveVideo.load();
            }
        }

        setVideoSource();

        if (mobileVideoQuery.addEventListener) {
            mobileVideoQuery.addEventListener('change', setVideoSource);
        } else if (mobileVideoQuery.addListener) {
            mobileVideoQuery.addListener(setVideoSource);
        }
    }
}
