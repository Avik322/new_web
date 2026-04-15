// public/js/name_mapping.js
(function(globalRoot) {
  'use strict';
  
  // Массы
  const MASS_KEYS = ['mass3', 'mass4', 'mass5', 'mass6', 'mass7', 'mass8', 'mass9'];

  const LABELS = {
    // Почва
    vwc1:      'Влажность почвы 1(%)',
    temp1:     'Tемпература почвы 1(°C)',
    ec1:       'EC 1(μСм/см)',
    vwc2:      'Влажность почвы 2(%)',
    temp2:     'Tемпература почвы 2(°C)',
    ec3:       'EC 2(μСм/см)',
    vwc3:      'Влажность почвы 3(%)',
    temp3:     'Tемпература почвы 3(°C)',
    ec3:       'EC 3(μСм/см)',
    ph:        'pH',
    
    // Климат
    air_temp:  'Tемпература воздуха (°C)',
    hum:       'Влажность воздуха (%)',
    dew_point: 'Точка росы (°C)',
    co2:       'CO₂ (ppm)',
    lux:       'Освещённость (лк)',
    
    // Вес 
    mass_sum:  'Σ масса (г)',
    mass_avg:  'Ср. масса (г)',
    
    mass3:     'Масса 1 (г)',
    mass4:     'Масса 2 (г)',
    mass5:     'Масса 3 (г)',
    mass6:     'Масса 4 (г)',
    mass7:     'Масса 5 (г)',
    mass8:     'Масса 6 (г)',
    mass9:     'Масса 7 (г)',

    // Время
    ts_iso:    'Время'
  };

  // Порядок экспорта
  const SERIES_KEYS = [
    'vwc1', 'temp1', 'ec1', 'vwc2', 'temp2', 'ec2', 'vwc3', 'temp3', 'ec3', 'ph',
    'air_temp', 'hum', 'dew_point', 'co2', 'lux',
    'mass_sum', 'mass_avg',
    ...MASS_KEYS , 'ts_iso'
  ];

  // Группы
  const GROUPS = {
    soil:    ['vwc1', 'temp1', 'ec1','vwc2', 'temp2', 'ec2','vwc3', 'temp3', 'ec3', 'ph'],
    climate: ['air_temp', 'hum', 'dew_point', 'co2', 'lux'],
    mass:    ['mass_sum', 'mass_avg', ...MASS_KEYS]
  };

  // Дефолтные графики
  const DEFAULT_VISIBLE = ['vwc2'];


  // Настройка цветов при 1ом запуске
  const COLORS = {
    vwc2: '#5cb2f0ff', 
    temp2: '#32f06bff', 
    ec2: '#2c164eff', 

    ph: '#8d5dbbff',

    air_temp: '#2d702aff', 
    hum: '#241d86ff', 
    dew_point: '#5a6ec5ff', 
    co2: '#ff00eaff', 

    lux: '#879633ff',

    mass_sum: '#d62728', 
    mass_avg: '#393b79',

    mass3: '#636363', 
    mass4: '#9c9ede', 
    mass5: '#c49c94', 
    mass6: '#98df8a', 
    mass7: '#ff9896', 
    mass8: '#aec7e8', 
    mass9: '#c5b0d5'
  };

  // Цвета и границы при 1ом запуске
  const SERIES_DEFAULTS = {
    'vwc2':    { color: COLORS.vwc2,    min: 50,   max: 110 },
    'temp2':   { color: COLORS.temp2,   min: 12,   max: 32  },
    'ec2':     { color: COLORS.ec2,     min: 0,   max: 10000  },
    'ph':      { color: COLORS.ph,      min: 4,   max: 9   },
    'air_temp':{ color: COLORS.air_temp,min: 12,   max: 32  },
    'hum':     { color: COLORS.hum,     min: -40,   max: 100 },
    'dew_point':{color: COLORS.dew_point,min: 12, max: 32 },
    'co2':     { color: COLORS.co2,     min: 0,   max: 1000},
    'lux':     { color: COLORS.lux,     min: 0,   max: 80000 },

    'mass_sum':{ color: COLORS.mass_sum,min: 0,   max: null },
    'mass_avg':{ color: COLORS.mass_avg,min: 0,   max: 30000 },

    'mass3':   { color: COLORS.mass3,   min: 0,   max: null },
    'mass4':   { color: COLORS.mass4,   min: 0,   max: null },
    'mass5':   { color: COLORS.mass5,   min: 0,   max: null },
    'mass6':   { color: COLORS.mass6,   min: 0,   max: null },
    'mass7':   { color: COLORS.mass7,   min: 0,   max: null },
    'mass8':   { color: COLORS.mass8,   min: 0,   max: null },
    'mass9':   { color: COLORS.mass9,   min: 0,   max: null },
  }

  const FALLBACK_COLORS = [
    '#1f77b4', '#ff7f0e', '#2ca02c', '#d62728', '#9467bd'
  ];

  const hashCode = str => {
    let h = 0;
    for (let i = 0; i < str.length; i++) h = ((h << 5) - h) + str.charCodeAt(i) | 0;
    return h;
  };

  const getColor = key => 
    COLORS[key] || 
    FALLBACK_COLORS[Math.abs(hashCode(String(key))) % FALLBACK_COLORS.length];

  const getSeriesDefaults = key => {
    return SERIES_DEFAULTS[key] || '#000000';
  }

   const getLabel = key => LABELS[key] || key


  // Экспорт в глобальную область
  const AppConfig = {
    massKeys: MASS_KEYS,
    labels: LABELS,
    seriesKeys: SERIES_KEYS,
    groups: GROUPS,
    defaultVisible: DEFAULT_VISIBLE,
    getColor: getColor, getSeriesDefaults, getLabel
  };

if (typeof module !== 'undefined' && module.exports) {
    module.exports = AppConfig;
  } else {
    globalRoot.AppConfig = AppConfig;
  }


})(typeof window !== 'undefined' ? window : this);
