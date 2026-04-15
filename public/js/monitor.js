'use strict';

(function() {
    const chartInstances = {};

    async function updateAllWidgets() {
        try {
            const r = await fetch('/api/monitor-history'); // Предполагаем, что тут данные всех систем
            const allData = await r.json();
            if (!allData || !allData.length) return;

            document.querySelectorAll('.widget-card').forEach(card => {
                const bId = card.dataset.block;
                const sId = card.dataset.system;

                // ФИЛЬТРАЦИЯ: Ищем последнюю запись именно для этого Блока и Системы
                const systemDataHistory = allData.filter(d => d.block_id == bId && d.system_id == sId);
                if (systemDataHistory.length === 0) return;

                const latest = systemDataHistory[systemDataHistory.length - 1];

                // Обновляем графики и значения внутри этой карточки
                card.querySelectorAll('.js-chart').forEach(canvas => {
                    const p = canvas.dataset.param;
                    const color = canvas.dataset.color;
                    const min = parseFloat(canvas.dataset.min);
                    const max = parseFloat(canvas.dataset.max);
                    const val = latest[p] || 0;

                    const percent = Math.min(Math.max(((val - min) / (max - min)) * 100, 0), 100);
                    
                    // Двигаем маркер
                    const marker = canvas.parentElement.querySelector('.js-marker-curr');
                    if (marker) marker.style.top = (100 - percent) + '%';

                    // Рисуем бар
                    const chartKey = `b${bId}s${sId}-${p}`;
                    drawVerticalBar(canvas, chartKey, percent, color);
                });

                // Обновляем текст
                card.querySelectorAll('.js-val').forEach(el => {
                    const p = el.dataset.param;
                    el.textContent = latest[p] !== undefined ? latest[p] : '--';
                });
            });
        } catch (e) { console.error("Update error:", e); }
    }

    function drawVerticalBar(canvas, key, value, color) {
        if (chartInstances[key]) {
            chartInstances[key].data.datasets[1].data = [value];
            chartInstances[key].update('none');
        } else {
            chartInstances[key] = new Chart(canvas.getContext('2d'), {
                type: 'bar',
                data: {
                    labels: [''],
                    datasets: [
                        { data: [100], backgroundColor: 'rgba(255,255,255,0.05)', barThickness: 24, borderRadius: 2 },
                        { data: [value], backgroundColor: color, barThickness: 16, borderRadius: 2 }
                    ]
                },
                options: {
                    responsive: true, maintainAspectRatio: false,
                    plugins: { legend: { display: false }, tooltip: { enabled: false } },
                    scales: {
                        x: { stacked: true, display: false },
                        y: { stacked: false, display: false, min: 0, max: 100 }
                    }
                }
            });
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        updateAllWidgets();
        setInterval(updateAllWidgets, 5000);
    });
})();