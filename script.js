const quizInvite = document.querySelector('.quiz-invite');
const mobileHeroPhoto = document.querySelector('.mobile-hero-photo');

if (quizInvite && mobileHeroPhoto) {
  const revealInvite = () => {
    // Let the first screen settle before drawing attention to the quiz.
    setTimeout(() => document.body.classList.add('quiz-ready'), 1400);
  };
  const intro = document.querySelector('#loader');
  if (intro) {
    const introObserver = new MutationObserver(() => {
      if (intro.isConnected) return;
      introObserver.disconnect();
      revealInvite();
    });
    introObserver.observe(document.body, { childList: true });
  } else {
    revealInvite();
  }

  quizInvite.querySelector('.invite-close').addEventListener('click', () => {
    quizInvite.hidden = true;
    const fallback = mobileHeroPhoto.getClientRects().length
      ? document.querySelector('.mobile-projects-bar .button')
      : document.querySelector('.callback');
    fallback.focus({ preventScroll: true });
  });

  // On mobile, show the compact launcher only after the hero photo scrolls offscreen.
  const observer = new IntersectionObserver(([entry]) => {
    quizInvite.classList.toggle('is-past-hero', entry.boundingClientRect.bottom < entry.rootBounds.top);
  }, { rootMargin: '-64px 0px 0px' });
  observer.observe(mobileHeroPhoto);
}

const filters = document.querySelector('#project-filters');
const projectCards = [...document.querySelectorAll('.project')];
const projectResults = document.querySelector('#project-results');
const emptyProjects = document.querySelector('.projects-empty');

function isInRange(value, min, max) {
  return (!min || value >= Number(min)) && (!max || value <= Number(max));
}

function filterProjects() {
  const criteria = Object.fromEntries(new FormData(filters));
  const query = criteria.query.trim().toLocaleLowerCase('ru');
  let matches = 0;

  for (const card of projectCards) {
    const { area, price, material, floors, bedrooms } = card.dataset;
    const title = card.querySelector('img').alt.toLocaleLowerCase('ru');
    const visible = title.includes(query)
      && isInRange(Number(area), criteria.areaMin, criteria.areaMax)
      && isInRange(Number(price), criteria.priceMin, criteria.priceMax)
      && (!criteria.material || material === criteria.material)
      && (!criteria.floors || floors === criteria.floors)
      && (!criteria.bedrooms || bedrooms === criteria.bedrooms);

    card.hidden = !visible;
    matches += Number(visible);
  }

  projectResults.textContent = `Найдено проектов: ${matches}`;
  emptyProjects.hidden = matches !== 0;
}

filters?.addEventListener('submit', event => {
  event.preventDefault();
  filterProjects();
});
filters?.addEventListener('input', filterProjects);
document.querySelector('.all-projects')?.addEventListener('click', () => {
  filters.reset();
  filterProjects();
  document.querySelector('#projects').scrollIntoView({ block: 'start' });
  filters.elements.query.focus({ preventScroll: true });
});

const dialog = document.querySelector('#demo-dialog');
const dialogContent = document.querySelector('#dialog-content');
const quizAnswers = [];

let quizContact = {};
let quizAdvanceTimer;

const quizSteps = [
  {
    title: 'У вас уже есть участок?',
    illustration: 'assets/tour-novaya-dubrava.jpg',
    choices: [
      { label: 'Да, участок есть' },
      { label: 'Нет, ищу участок' },
    ],
  },
  {
    title: 'Какие дома вам нравятся?',
    widePhotos: true,
    choices: [
      { label: 'Одноэтажные', image: 'assets/project-sloboda.png' },
      { label: 'Мансардные', visual: 'attic' },
      { label: 'Двухэтажные', image: 'assets/project-kozelki.png' },
    ],
  },
  {
    title: 'Какая площадь дома вам подходит?',
    widePhotos: true,
    choices: [
      { label: 'До 100 м²', visual: 'area-small' },
      { label: 'До 150 м²', visual: 'area-medium' },
      { label: 'Более 150 м²', visual: 'area-large' },
    ],
  },
  {
    title: 'Какой бюджет вы планируете на строительство дома?',
    choices: [
      { label: 'До 10 млн ₽' },
      { label: '10–15 млн ₽' },
      { label: '15–20 млн ₽' },
      { label: 'Более 20 млн ₽' },
    ],
  },
];

const contactFields = `
  <div class="dialog-fields">
    <input name="name" aria-label="Ваше имя" placeholder="Ваше имя" autocomplete="name" required>
    <input name="phone" aria-label="Ваш телефон" placeholder="Ваш телефон" type="tel"
           autocomplete="tel" minlength="7" pattern="[+0-9\\s\\(\\)\\-]{7,24}" required>
  </div>
  <label class="dialog-check">
    <input type="checkbox" name="consent" required>
    Согласие на обработку персональных данных
  </label>
`;

function dialogHeading(kicker, title, description = '') {
  return `
    <p class="dialog-kicker">${kicker}</p>
    <h2 id="dialog-title" tabindex="-1">${title}</h2>
    ${description ? `<p class="dialog-description">${description}</p>` : ''}
  `;
}

function renderDialog(markup, variant = '') {
  clearTimeout(quizAdvanceTimer);
  const isModal = variant !== 'quiz';
  if (dialog.open && dialog.matches(':modal') !== isModal) dialog.close();

  dialog.classList.toggle('dialog--project', variant === 'project');
  dialog.classList.toggle('dialog--proposal', variant === 'proposal');
  dialog.classList.toggle('dialog--tour', variant === 'tour');
  dialog.classList.toggle('dialog--quiz', variant === 'quiz');
  dialogContent.innerHTML = markup;
  if (!dialog.open) {
    if (isModal) dialog.showModal();
    else dialog.show();
  }
  dialog.scrollTop = 0;
  dialog.querySelector('#dialog-title').focus({ preventScroll: true });
}

function renderQuiz(markup, direction) {
  renderDialog(`<div class="quiz-panel" data-direction="${direction}">${markup}</div>`, 'quiz');
}

function showQuiz(step, direction = 'forward') {
  const total = quizSteps.length + 1;
  const heading = `Шаг ${step + 1} из ${total}`;
  const back = step > 0
    ? `<button class="button button--outline" type="button" data-quiz-back="${step - 1}">Назад</button>`
    : '';
  const progress = `<progress class="quiz-progress" value="${step + 1}" max="${total}" aria-label="Прогресс квиза"></progress>`;

  if (step < quizSteps.length) {
    const { title, choices, widePhotos, illustration } = quizSteps[step];
    const options = choices.map(({ label, image, visual }, index) => `
      <label class="quiz-option">
        <input type="radio" name="answer" value="${index}" required ${quizAnswers[step] === String(index) ? 'checked' : ''}>
        ${image ? `<img class="quiz-option-visual" src="${image}" alt="" width="480" height="381">` : ''}
        ${visual ? `<span class="quiz-option-visual quiz-visual--${visual}" aria-hidden="true"></span>` : ''}
        <span class="quiz-option-label">${label}</span>
      </label>
    `).join('');

    const answers = `<fieldset class="quiz-options${widePhotos ? ' quiz-options--photos' : ''}" data-count="${choices.length}" aria-labelledby="dialog-title">${options}</fieldset>`;
    const question = illustration
      ? `<div class="quiz-question--illustrated">${answers}<img src="${illustration}" alt="Дом на строительном участке" width="720" height="442"></div>`
      : answers;

    renderQuiz(`
      ${dialogHeading(heading, title)}
      <form data-quiz-question="${step}">
        ${question}
        ${progress}
        <div class="quiz-actions">${back}<button class="button" type="submit">Далее</button></div>
      </form>
    `, direction);
    return;
  }

  const quizFields = contactFields.replace('</div>', `
    <input name="email" aria-label="Ваш email" placeholder="Ваш email (необязательно)" type="email" autocomplete="email">
  </div>`);

  renderQuiz(`
    ${dialogHeading(heading, 'Оставьте ваш контакт',
      'Подберём подходящие проекты и подготовим расчёт стоимости.')}
    <form data-demo-form="Подбор проекта" data-quiz-contact>
      ${quizFields}
      ${progress}
      <div class="quiz-actions">${back}<button class="button" type="submit">Получить подборку</button></div>
    </form>
  `, direction);

  const form = dialogContent.querySelector('[data-quiz-contact]');
  for (const name of ['name', 'phone', 'email']) {
    form.elements[name].value = quizContact[name] ?? '';
  }
  form.elements.consent.checked = quizContact.consent === 'on';
}

const contactDialogs = {
  tour: {
    kicker: 'ЭКСКУРСИЯ ДОМАКС',
    title: 'Записаться на экскурсию',
    description: 'Покажем, как мы строим дома. Оставьте контакты, чтобы согласовать объект и время визита.',
    fields: `
      <fieldset class="tour-object-options">
        <legend>Какой объект хотите посмотреть?</legend>
        <label><input type="radio" name="object" value="in-progress" checked> Строящийся дом</label>
        <label><input type="radio" name="object" value="finished"> Готовый дом</label>
      </fieldset>
    `,
    button: 'Записаться на экскурсию',
  },
  callback: {
    kicker: 'ОБРАТНЫЙ ЗВОНОК',
    title: 'Заказать звонок',
    description: 'Оставьте имя и телефон для связи.',
    button: 'Заказать звонок',
  },
  estimate: {
    kicker: 'СРАВНЕНИЕ СМЕТ',
    title: 'Прикрепить смету',
    description: 'Выберите файл со сметой и укажите контактные данные.',
    fields: `<label class="dialog-file">Файл со сметой <input type="file" name="estimate" required></label>`,
    button: 'Отправить смету',
  },
};

function showContactForm(type) {
  const { kicker, title, description, fields = '', button } = contactDialogs[type];
  const content = `
    ${dialogHeading(kicker, title, description)}
    <form data-demo-form="${kicker}">
      ${fields}
      ${contactFields}
      <button class="button dialog-submit" type="submit">${button}</button>
    </form>
  `;
  if (type !== 'tour') {
    renderDialog(content);
    return;
  }
  renderDialog(`
    <div class="tour-dialog-layout">
      <img class="tour-dialog-photo" src="tour-winter.webp" width="800" height="1000"
           alt="Кирпичный дом на этапе строительства зимой">
      <div class="tour-dialog-form">${content}</div>
    </div>
  `, 'tour');
}

const proposalTemplate = `
    <div class="proposal-header">
      <h2 id="dialog-title" tabindex="-1">Коммерческое предложение<br> по вашему дому</h2>
      <p>Свяжемся с вами, уточним детали проекта и подготовим предложение.</p>
    </div>
    <p class="proposal-project" hidden>Выбранный проект: <strong></strong></p>

    <form class="proposal-form" method="post">
      <div class="proposal-fields">
        <label for="proposal-name">Ваше имя *
          <input id="proposal-name" name="name" autocomplete="name" placeholder="Введите имя" required>
        </label>
        <label for="proposal-phone">Ваш телефон *
          <input id="proposal-phone" name="phone" type="tel" autocomplete="tel" placeholder="+7 (___) ___-__-__"
                 pattern="[+0-9\\s\\(\\)\\-]{7,24}" title="Введите номер телефона, например +7 (927) 123-45-67" required>
        </label>
        <label for="proposal-email">Ваш email
          <input id="proposal-email" name="email" type="email" autocomplete="email" placeholder="name@example.ru">
        </label>
      </div>
      <div class="proposal-consents">
        <label><input type="checkbox" name="consent" required>
          <span>Я даю <a href="https://domax-samara.ru/wp-content/uploads/2025/12/politica-konfidencialnosti.pdf" target="_blank" rel="noopener">согласие на обработку персональных данных</a>. *</span>
        </label>
        <label><input type="checkbox" name="news">
          <span>Я согласен получать новости и специальные предложения (необязательно).</span>
        </label>
      </div>
      <div class="proposal-actions">
        <button class="button" type="submit">Запросить предложение</button>
        <span>* Обязательные поля</span>
      </div>
      <p class="proposal-status" role="status"></p>
    </form>
`;

function showProposal(projectTitle = '') {
  renderDialog(proposalTemplate, 'proposal');

  const project = dialogContent.querySelector('.proposal-project');
  if (projectTitle) {
    project.querySelector('strong').textContent = projectTitle;
    project.hidden = false;
  }

  const form = dialogContent.querySelector('.proposal-form');
  const status = form.querySelector('.proposal-status');

  form.addEventListener('input', () => {
    status.textContent = '';
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    form.reset();
    status.textContent = projectTitle
      ? `Демо: заявка по проекту «${projectTitle}» заполнена. Данные не отправлены.`
      : 'Демо: заявка заполнена. Данные не отправлены.';
  });
}

function showProject(card) {
  const photo = card.querySelector('img');
  const { area, price, material, floors, bedrooms, url } = card.dataset;

  renderDialog(`
    ${dialogHeading('КАТАЛОГ ПРОЕКТОВ', photo.alt)}
    <img class="dialog-project-image" src="${photo.getAttribute('src')}" alt="${photo.alt}" width="480" height="381">
    <p class="dialog-description">
      Площадь: ${area} м² · Этажей: ${floors} · Спален: ${bedrooms}<br>
      Материал: ${material} · Стоимость от ${Number(price).toLocaleString('ru-RU')} ₽
    </p>
    <div class="project-dialog-actions">
      <button class="button" type="button" data-request-proposal>Хочу такой дом</button>
      <a class="button button--outline" href="${url}" target="_blank" rel="noopener">Смотреть проект</a>
    </div>
  `, 'project');

  dialogContent.querySelector('[data-request-proposal]').addEventListener('click', () => {
    showProposal(photo.alt);
  });
}

for (const card of projectCards) {
  card.addEventListener('click', () => showProject(card));
}

document.addEventListener('click', event => {
  const trigger = event.target.closest('[data-open]');
  if (!trigger) return;

  const type = trigger.dataset.open;
  if (type === 'proposal') {
    showProposal(trigger.dataset.project);
  } else if (type === 'quiz') {
    quizAnswers.length = 0;
    quizContact = {};
    showQuiz(0, 'start');
  } else if (type === 'max') {
    renderDialog(`
      ${dialogHeading('КОНТАКТЫ', 'Связаться в MAX', 'Номер телефона компании')}
      <p class="dialog-description">+7 927 29 00 202</p><p class="dialog-description">Прямая ссылка MAX пока не подтверждена.</p><a class="button dialog-return" href="https://t.me/+79272900202" target="_blank" rel="noopener">Написать в Telegram</a>
    `);
  } else if (type in contactDialogs) {
    showContactForm(type);
  }
});

dialogContent.addEventListener('click', event => {
  const answer = event.target.closest('[data-quiz-question] input[type="radio"]');
  if (answer) {
    const form = answer.form;
    clearTimeout(quizAdvanceTimer);
    // Let visitors see the selected card before the next question appears.
    quizAdvanceTimer = setTimeout(() => {
      if (dialog.open && dialogContent.contains(form)) form.requestSubmit();
    }, 240);
    return;
  }

  const stepButton = event.target.closest('[data-quiz-back]');
  if (!stepButton) return;

  const form = stepButton.closest('form');
  if (form?.hasAttribute('data-quiz-contact')) {
    quizContact = Object.fromEntries(new FormData(form));
  } else if (form?.hasAttribute('data-quiz-question')) {
    quizAnswers[Number(form.dataset.quizQuestion)] = new FormData(form).get('answer');
  }
  showQuiz(Number(stepButton.dataset.quizBack), 'back');
});

dialogContent.addEventListener('submit', event => {
  const question = event.target.closest('[data-quiz-question]');
  if (question) {
    event.preventDefault();
    const step = Number(question.dataset.quizQuestion);
    quizAnswers[step] = new FormData(question).get('answer');
    showQuiz(step + 1);
    return;
  }

  const demoForm = event.target.closest('[data-demo-form]');
  if (!demoForm) return;

  event.preventDefault();
  if (demoForm.hasAttribute('data-quiz-contact')) {
    renderDialog(`
      ${dialogHeading('Подбор проекта', 'Анкета заполнена', 'Демонстрационная версия. Контакты и ответы не отправлены.')}
      <form method="dialog"><button class="button dialog-return" value="done">Закрыть</button></form>
    `, 'quiz');
    return;
  }
  renderDialog(`
    ${dialogHeading(demoForm.dataset.demoForm, 'Заявка заполнена', 'Демонстрационная версия. Контакты не отправлены.')}
    <form method="dialog">
      <button class="button dialog-return" value="done">К главной</button>
    </form>
  `);
});

document.querySelector('[data-inline-callback]')?.addEventListener('submit', event => {
  event.preventDefault();
  event.currentTarget.querySelector('.about-callback-status').textContent =
    'Демонстрационная версия. Контакты не отправлены.';
});

dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right
      || event.clientY < bounds.top || event.clientY > bounds.bottom) {
    dialog.close();
  }
});

dialog.addEventListener('keydown', event => {
  if (event.key === 'Escape' && dialog.classList.contains('dialog--quiz')) {
    event.preventDefault();
    dialog.close();
  }
});

dialog.addEventListener('close', () => {
  if (!dialog.open) {
    clearTimeout(quizAdvanceTimer);
    dialogContent.replaceChildren();
  }
});
