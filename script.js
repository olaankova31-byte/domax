const menuToggle = document.querySelector('.menu-toggle');
const mainMenu = document.querySelector('#main-menu');

function setMenuOpen(open) {
  mainMenu.classList.toggle('is-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
}

menuToggle.addEventListener('click', () => setMenuOpen(!mainMenu.classList.contains('is-open')));
mainMenu.addEventListener('click', event => {
  if (event.target.closest('a')) setMenuOpen(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && mainMenu.classList.contains('is-open')) {
    setMenuOpen(false);
    menuToggle.focus();
  }
});
document.querySelector('.invite-close').addEventListener('click', () => {
  document.querySelector('.quiz-invite').hidden = true;
  document.querySelector('.callback').focus({ preventScroll: true });
});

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

filters.addEventListener('submit', event => {
  event.preventDefault();
  filterProjects();
});
filters.addEventListener('input', filterProjects);
document.querySelector('.all-projects').addEventListener('click', () => {
  filters.reset();
  filterProjects();
  document.querySelector('#projects').scrollIntoView({ block: 'start' });
  filters.elements.query.focus({ preventScroll: true });
});

const dialog = document.querySelector('#demo-dialog');
const dialogContent = document.querySelector('#dialog-content');
const quizAnswers = [];

const quizSteps = [
  {
    title: 'У вас есть участок?',
    description: 'Так мы учтём, насколько вы готовы к строительству.',
    choices: ['Да, участок уже есть', 'Подбираю участок', 'Пока не решил(а)'],
  },
  {
    title: 'Какая площадь нужна?',
    description: 'Ориентировочного ответа достаточно.',
    choices: ['До 100 м²', '100–150 м²', 'Больше 150 м²', 'Пока не определились'],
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
  dialog.classList.toggle('dialog--project', variant === 'project');
  dialog.classList.toggle('dialog--proposal', variant === 'proposal');
  dialogContent.innerHTML = markup;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  dialog.querySelector('#dialog-title').focus({ preventScroll: true });
}

function showQuiz(step = 0) {
  const heading = `ПОДОБРАТЬ ДОМ · ${step + 1} ИЗ 3`;
  const back = `<button class="button button--outline dialog-back" type="button" data-quiz-step="${step - 1}">Назад</button>`;

  if (step < quizSteps.length) {
    const { title, description, choices } = quizSteps[step];
    const options = choices.map((choice, index) => `
      <button type="button" data-quiz-choice="${index}" data-quiz-step="${step}">
        ${choice}<span aria-hidden="true">→</span>
      </button>
    `).join('');

    renderDialog(`
      ${dialogHeading(heading, title, description)}
      <div class="dialog-options">${options}</div>
      ${step > 0 ? back : ''}
    `);
    return;
  }

  renderDialog(`
    ${dialogHeading(heading, 'Куда отправить подборку?', 'Оставьте имя и телефон для связи.')}
    <p class="dialog-summary">Участок: ${quizAnswers[0]}<br>Площадь: ${quizAnswers[1]}</p>
    <form data-demo-form="ПОДОБРАТЬ ДОМ">
      ${contactFields}
      <button class="button dialog-submit" type="submit">Получить подборку</button>
    </form>
    ${back}
  `);
}

const contactDialogs = {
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
  tour: {
    kicker: 'ЗАПИСЬ НА ЭКСКУРСИЮ',
    title: 'Экскурсия по объектам',
    description: 'Выберите, какой объект хотите посмотреть.',
    fields: `
      <fieldset class="tour-options">
        <legend>Выберите объект</legend>
        <label><input type="radio" name="object" value="finished" required> Построенный дом</label>
        <label><input type="radio" name="object" value="under-construction"> Строящийся объект</label>
      </fieldset>
    `,
    button: 'Оставить заявку',
  },
};

function showContactForm(type) {
  const { kicker, title, description, fields = '', button } = contactDialogs[type];
  renderDialog(`
    ${dialogHeading(kicker, title, description)}
    <form data-demo-form="${kicker}">
      ${fields}
      ${contactFields}
      <button class="button dialog-submit" type="submit">${button}</button>
    </form>
  `);
}

const proposalTemplate = document.querySelector('#proposal-template');

function showProposal(projectTitle = '') {
  renderDialog(proposalTemplate.innerHTML, 'proposal');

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
      <button class="button" type="button" data-request-proposal>Запросить предложение</button>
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
    showProposal();
  } else if (type === 'quiz') {
    quizAnswers.length = 0;
    showQuiz();
  } else if (type === 'max') {
    renderDialog(`
      ${dialogHeading('КОНТАКТЫ', 'Связаться в MAX', 'Номер телефона компании')}
      <a class="button dialog-return" href="tel:+79272900202">+7 927 29 00 202</a>
    `);
  } else if (type in contactDialogs) {
    showContactForm(type);
  }
});

dialogContent.addEventListener('click', event => {
  const stepButton = event.target.closest('[data-quiz-step]');
  if (!stepButton) return;

  const step = Number(stepButton.dataset.quizStep);
  if (stepButton.hasAttribute('data-quiz-choice')) {
    quizAnswers[step] = quizSteps[step].choices[Number(stepButton.dataset.quizChoice)];
    showQuiz(step + 1);
  } else {
    showQuiz(step);
  }
});

dialogContent.addEventListener('submit', event => {
  const demoForm = event.target.closest('[data-demo-form]');
  if (!demoForm) return;

  event.preventDefault();
  renderDialog(`
    ${dialogHeading(demoForm.dataset.demoForm, 'Заявка принята', 'Так выглядит экран подтверждения в демонстрационной версии.')}
    <form method="dialog">
      <button class="button dialog-return" value="done">К главной</button>
    </form>
  `);
});

dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right
      || event.clientY < bounds.top || event.clientY > bounds.bottom) {
    dialog.close();
  }
});

dialog.addEventListener('close', () => {
  if (!dialog.open) dialogContent.replaceChildren();
});
