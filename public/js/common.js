'use strict';

window.AppState = {
    interval: localStorage.getItem('anax_interval') || '5',
    dateFrom: localStorage.getItem('anax_date_from') || '',
    dateTo:   localStorage.getItem('anax_date_to') || '',
    selectedSystems: JSON.parse(localStorage.getItem('anax_selected_systems')) || [{ bblock_id: 1, system_id: 2 }],
    selectedParams: JSON.parse(localStorage.getItem('anax_params')) || ['tmp1', 'co2', 'lht', 'hmd1_co2', 'mass_avg']
};

(function() {
  const MONTHS = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];

  const $ = s => document.querySelector(s);
  const $$ = s => document.querySelectorAll(s);

  // Установка активного пункта меню
  function setActiveNav() {
      const currentPath = window.location.pathname;
      $$('.sidebar-icon').forEach(link => {
          if (link.getAttribute('href') === currentPath) {
              link.classList.add('active');
          } else {
              link.classList.remove('active');
          }
      });
  }
  
  // Синхронизация виджетов в шапке с состоянием приложения
  function syncHeader() {
    const elInterval = $('#header-interval-val');
    if (elInterval) elInterval.textContent = window.AppState.interval;

    const elSystems = $('#header-systems-count');
    if (elSystems) elSystems.textContent = window.AppState.selectedSystems.length;

    const elParams = $('#header-params-count');
    if (elParams) elParams.textContent = window.AppState.selectedParams.length;

    if (window.AppState.dateFrom) {
      const d = new Date(window.AppState.dateFrom);
      const elDay = $('#header-date-from-day');
      const elMonth = $('#header-date-from-month');
      if (elDay) elDay.textContent = d.getDate();
      if (elMonth) elMonth.textContent = MONTHS[d.getMonth()];
    }

    if (window.AppState.dateTo) {
      const d = new Date(window.AppState.dateTo);
      const elDay = $('#header-date-to-day');
      const elMonth = $('#header-date-to-month');
      if (elDay) elDay.textContent = d.getDate();
      if (elMonth) elMonth.textContent = MONTHS[d.getMonth()];
    }
  }

  // Инициализация событий для виджетов в шапке
  function initWidgetEvents() {
    // interval
    const elIntervalWidget = $('.h-widget[data-type="interval"]');
    if(elIntervalWidget) {
      elIntervalWidget.addEventListener('click', () => {
        const newVal = prompt('Введите интервал в минутах', window.AppState.interval);
        if (newVal && !isNaN(newVal) && newVal > 0) {
          window.AppState.interval = newVal;
          localStorage.setItem('anax_interval', newVal);
          syncHeader();
          window.dispatchEvent(new CustomEvent('app:config-changed'));
        }
      });
    }

    // date
    $$('.h-widget[data-type="date"]').forEach(widget => {
      widget.addEventListener('click', () => {
        const isStart = widget.classList.contains('js-date-start');
        const picker = document.createElement('input');
        picker.type = 'datetime-local';
        picker.style.position = 'absolute';
        picker.style.opacity = '0';
        
        const currentVal = isStart ? window.AppState.dateFrom : window.AppState.dateTo;
        if (currentVal) picker.value = currentVal.slice(0, 16);

        picker.addEventListener('change', (e) => {
          const val = e.target.value;
          if(isStart) {
            window.AppState.dateFrom = val;
            localStorage.setItem('anax_date_from', val);
          } else {
            window.AppState.dateTo = val;
            localStorage.setItem('anax_date_to', val);
          }
          syncHeader();
          window.dispatchEvent(new CustomEvent('app:config-changed'));
          picker.remove();
        });

        document.body.appendChild(picker);
        if ('showPicker' in picker) {
          picker.showPicker();
        } else {
          picker.click();
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    setActiveNav();
    syncHeader();
    initWidgetEvents();
  });

})();