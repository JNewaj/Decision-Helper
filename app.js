// State
let options = [];
let criteria = [];
let scores = {}; // format: { optionId: { criteriaId: score } }
let resultsChart = null;

// DOM Elements
const optionForm = document.getElementById('option-form');
const optionInput = document.getElementById('option-input');
const optionsList = document.getElementById('options-list');

const criterionForm = document.getElementById('criterion-form');
const criterionInput = document.getElementById('criterion-input');
const criterionWeight = document.getElementById('criterion-weight');
const criteriaList = document.getElementById('criteria-list');

const matrixAlert = document.getElementById('matrix-alert');
const matrixWrapper = document.getElementById('matrix-wrapper');
const matrixHeader = document.getElementById('matrix-header');
const matrixBody = document.getElementById('matrix-body');
const calculateBtn = document.getElementById('calculate-btn');

const resultsSection = document.getElementById('results-section');
const winnerNameEl = document.getElementById('winner-name');
const winnerScoreEl = document.getElementById('winner-score');
const breakdownHeader = document.getElementById('breakdown-header');
const breakdownBody = document.getElementById('breakdown-body');

// Generate unique IDs
const generateId = () => Math.random().toString(36).substr(2, 9);

// Event Listeners
optionForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = optionInput.value.trim();

    if (name) {
        addOption(name);
        optionInput.value = '';
    }
});

criterionForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = criterionInput.value.trim();
    const weight = parseInt(criterionWeight.value);

    if (name && weight >= 1 && weight <= 10) {
        addCriterion(name, weight);
        criterionInput.value = '';
        criterionWeight.value = '5';
    }
});

calculateBtn.addEventListener('click', calculateResults);

// Core Functions
function addOption(name) {
    const newOption = { id: generateId(), name };

    options.push(newOption);
    scores[newOption.id] = {};

    renderOptions();
    updateMatrix();
}

function removeOption(id) {
    options = options.filter(opt => opt.id !== id);

    delete scores[id];

    renderOptions();
    updateMatrix();

    resultsSection.classList.add('hidden');
}

function addCriterion(name, weight) {
    const newCriterion = { id: generateId(), name, weight };

    criteria.push(newCriterion);

    renderCriteria();
    updateMatrix();
}

function removeCriterion(id) {
    criteria = criteria.filter(crit => crit.id !== id);

    // Remove criterion from scores
    for (const optId in scores) {
        delete scores[optId][id];
    }

    renderCriteria();
    updateMatrix();

    resultsSection.classList.add('hidden');
}

function updateScore(optionId, criteriaId, value) {
    const score = parseInt(value) || 0;

    // Clamp between 1 and 10
    const clampedScore = Math.max(1, Math.min(10, score));

    if (!scores[optionId]) {
        scores[optionId] = {};
    }

    scores[optionId][criteriaId] = clampedScore;
}

// Render Functions
function renderOptions() {
    optionsList.innerHTML = '';

    options.forEach(opt => {
        const li = document.createElement('li');

        li.className = 'flex items-center justify-between bg-white/5 border border-white/10 p-3 rounded-lg fade-in';

        li.innerHTML = `
            <span class="text-white font-medium break-words pr-2">${opt.name}</span>

            <button onclick="removeOption('${opt.id}')" class="text-slate-400 hover:text-red-400 transition-colors" title="Remove">
                <i class="fa-solid fa-trash-can"></i>
            </button>
        `;

        optionsList.appendChild(li);
    });
}

function renderCriteria() {
    criteriaList.innerHTML = '';

    criteria.forEach(crit => {
        const li = document.createElement('li');

        li.className = 'flex items-center justify-between bg-white/5 border border-white/10 p-3 rounded-lg fade-in';

        li.innerHTML = `
            <div class="flex flex-col">
                <span class="text-white font-medium break-words">${crit.name}</span>

                <span class="text-xs text-brand-300 font-semibold mt-1">
                    Weight: ${crit.weight}
                </span>
            </div>

            <button onclick="removeCriterion('${crit.id}')" class="text-slate-400 hover:text-red-400 transition-colors" title="Remove">
                <i class="fa-solid fa-trash-can"></i>
            </button>
        `;

        criteriaList.appendChild(li);
    });
}

function updateMatrix() {
    if (options.length === 0 || criteria.length === 0) {
        matrixAlert.classList.remove('hidden');
        matrixWrapper.classList.add('hidden');
        calculateBtn.classList.add('hidden');
        return;
    }

    matrixAlert.classList.add('hidden');
    matrixWrapper.classList.remove('hidden');
    calculateBtn.classList.remove('hidden');

    // Rebuild Header
    matrixHeader.innerHTML = `
        <th class="p-4 text-slate-400 font-medium sticky left-0 bg-[#161b33] z-10 w-48 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.5)]">
            Options \\ Criteria
        </th>
    `;

    criteria.forEach(crit => {
        const th = document.createElement('th');

        th.className = 'p-4 text-center min-w-[120px]';

        th.innerHTML = `
            <div class="text-white font-medium break-words">${crit.name}</div>

            <div class="text-xs text-brand-400 font-semibold mt-1">
                Wt: ${crit.weight}
            </div>
        `;

        matrixHeader.appendChild(th);
    });

    // Rebuild Body
    matrixBody.innerHTML = '';

    options.forEach((opt, index) => {
        const tr = document.createElement('tr');

        tr.className = index !== options.length - 1
            ? 'border-b border-white/5'
            : '';

        let rowHtml = `
            <td class="p-4 sticky left-0 bg-[#161b33] z-10 font-medium text-white shadow-[2px_0_5px_-2px_rgba(0,0,0,0.5)]">
                ${opt.name}
            </td>
        `;

        criteria.forEach(crit => {
            const currentScore =
                (scores[opt.id] && scores[opt.id][crit.id])
                    ? scores[opt.id][crit.id]
                    : '';

            rowHtml += `
                <td class="p-3 text-center min-w-[120px]">
                    <input
                        type="number"
                        min="1"
                        max="10"
                        placeholder="1-10"
                        value="${currentScore}"
                        onchange="updateScore('${opt.id}', '${crit.id}', this.value)"
                        class="w-full bg-white/5 border border-white/10 rounded px-2 py-2 text-center text-white focus:ring-2 focus:ring-brand-500 outline-none transition-all placeholder-slate-600"
                    >
                </td>
            `;
        });

        tr.innerHTML = rowHtml;

        matrixBody.appendChild(tr);
    });
}

function calculateResults() {
    // Validate that all scores are filled
    let allFilled = true;

    for (const opt of options) {
        for (const crit of criteria) {
            if (!scores[opt.id] || !scores[opt.id][crit.id]) {
                allFilled = false;
                break;
            }
        }
    }

    if (!allFilled) {
        alert("Please assign a score (1-10) for every option against every criterion.");
        return;
    }

    const results = options.map(opt => {
        let totalScore = 0;

        const breakdown = {};

        criteria.forEach(crit => {
            const score = scores[opt.id][crit.id];

            const weightedScore = score * crit.weight;

            totalScore += weightedScore;

            breakdown[crit.id] = { score, weightedScore };
        });

        return { ...opt, totalScore, breakdown };
    });

    // Sort descending by total score
    results.sort((a, b) => b.totalScore - a.totalScore);

    displayResults(results);
}

function displayResults(results) {
    resultsSection.classList.remove('hidden');

    resultsSection.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });

    const winner = results[0];

    winnerNameEl.textContent = winner.name;
    winnerScoreEl.textContent = winner.totalScore;

    renderChart(results);
    renderDetailedBreakdown(results);
}

function renderDetailedBreakdown(results) {
    // Header
    breakdownHeader.innerHTML = `
        <tr>
            <th class="py-3 px-4 font-medium text-white sticky left-0 bg-[#161b33]">
                Option
            </th>

            <th class="py-3 px-4 font-medium text-center text-brand-300">
                Total Score
            </th>
    `;

    criteria.forEach(crit => {
        breakdownHeader.querySelector('tr').innerHTML += `
            <th class="py-3 px-4 font-medium text-center min-w-[100px]">
                ${crit.name}
                <br>
                <span class="text-xs text-slate-500">
                    (Wt: ${crit.weight})
                </span>
            </th>
        `;
    });

    breakdownHeader.innerHTML += '</tr>';

    // Body
    breakdownBody.innerHTML = '';

    results.forEach((res, index) => {
        const isWinner = index === 0;

        let rowHtml = `
            <tr class="hover:bg-white/5 transition-colors">

                <td class="py-3 px-4 sticky left-0 ${
                    isWinner ? 'bg-brand-900/50' : 'bg-[#161b33]'
                } font-medium text-white shadow-[2px_0_5px_-2px_rgba(0,0,0,0.5)]">

                    ${res.name}

                    ${
                        isWinner
                            ? '<i class="fa-solid fa-crown text-yellow-400 ml-2 text-xs"></i>'
                            : ''
                    }

                </td>

                <td class="py-3 px-4 text-center font-bold ${
                    isWinner ? 'text-brand-400' : 'text-slate-300'
                }">

                    ${res.totalScore}

                </td>
        `;

        criteria.forEach(crit => {
            const data = res.breakdown[crit.id];

            rowHtml += `
                <td class="py-3 px-4 text-center">

                    <div class="text-sm text-slate-300">
                        ${data.score}

                        <span class="text-xs text-slate-500 mx-1">
                            &times;
                        </span>

                        ${crit.weight}
                    </div>

                    <div class="text-xs font-semibold text-brand-300 mt-0.5">
                        = ${data.weightedScore}
                    </div>

                </td>
            `;
        });

        rowHtml += `</tr>`;

        breakdownBody.innerHTML += rowHtml;
    });
}

function renderChart(results) {
    const ctx = document
        .getElementById('resultsChart')
        .getContext('2d');

    const labels = results.map(r => r.name);
    const data = results.map(r => r.totalScore);

    // Gradient for bars
    const gradient = ctx.createLinearGradient(0, 0, 0, 400);

    gradient.addColorStop(0, 'rgba(167, 139, 250, 0.8)');
    gradient.addColorStop(1, 'rgba(236, 72, 153, 0.8)');

    const hoverGradient = ctx.createLinearGradient(0, 0, 0, 400);

    hoverGradient.addColorStop(0, 'rgba(167, 139, 250, 1)');
    hoverGradient.addColorStop(1, 'rgba(236, 72, 153, 1)');

    // Destroy existing chart if it exists
    if (resultsChart) {
        resultsChart.destroy();
    }

    Chart.defaults.color = '#94a3b8';
    Chart.defaults.font.family = "'Inter', sans-serif";

    resultsChart = new Chart(ctx, {
        type: 'bar',

        data: {
            labels: labels,

            datasets: [{
                label: 'Total Weighted Score',
                data: data,
                backgroundColor: gradient,
                hoverBackgroundColor: hoverGradient,
                borderRadius: 6,
                borderWidth: 0,
                barPercentage: 0.6
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    display: false
                },

                tooltip: {
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    titleColor: '#fff',
                    bodyColor: '#e2e8f0',
                    padding: 12,
                    cornerRadius: 8,
                    displayColors: false,

                    callbacks: {
                        label: function(context) {
                            return `Score: ${context.raw}`;
                        }
                    }
                }
            },

            scales: {
                y: {
                    beginAtZero: true,

                    grid: {
                        color: 'rgba(255, 255, 255, 0.05)',
                        drawBorder: false
                    },

                    ticks: {
                        padding: 10
                    }
                },

                x: {
                    grid: {
                        display: false,
                        drawBorder: false
                    },

                    ticks: {
                        padding: 10
                    }
                }
            },

            animation: {
                duration: 1000,
                easing: 'easeOutQuart'
            }
        }
    });
}