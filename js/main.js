/* ============================================
   COVID-19 TRACKER - MAIN JAVASCRIPT
   Real-time data fetching, charts, interactions
   ============================================ */

// Global Variables
let allCountriesData = [];
let globalData = {};
let historicalData = {};
let continentData = [];
let currentPage = 1;
let itemsPerPage = 15;
let filteredCountries = [];
let trendChartInstance = null;
let distributionChartInstance = null;
let continentChartInstance = null;
let modalChartInstance = null;

// API Endpoints
const API = {
    all: 'https://disease.sh/v3/covid-19/all',
    countries: 'https://disease.sh/v3/covid-19/countries',
    historical: 'https://disease.sh/v3/covid-19/historical/all?lastdays=30',
    continents: 'https://disease.sh/v3/covid-19/continents'
};

// ============================================
// UTILITY FUNCTIONS
// ============================================

function formatNumber(num) {
    if (num === null || num === undefined) return '0';
    return num.toLocaleString('en-US');
}

function formatCompact(num) {
    if (num === null || num === undefined) return '0';
    if (num >= 1000000000) return (num / 1000000000).toFixed(1) + 'B';
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toLocaleString();
}

function animateValue(element, start, end, duration = 1500) {
    const range = end - start;
    const minTimer = 50;
    let stepTime = Math.abs(Math.floor(duration / range));
    stepTime = Math.max(stepTime, minTimer);
    let startTime = new Date().getTime();
    let endTime = startTime + duration;
    let timer;

    function run() {
        let now = new Date().getTime();
        let remaining = Math.max((endTime - now) / duration, 0);
        let value = Math.round(end - (remaining * range));
        element.textContent = formatNumber(value);
        if (value === end) clearInterval(timer);
    }

    timer = setInterval(run, stepTime);
    run();
}

function formatDate(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// ============================================
// FETCH DATA
// ============================================

async function fetchAllData() {
    try {
        const [allRes, countriesRes, historicalRes, continentsRes] = await Promise.all([
            fetch(API.all),
            fetch(API.countries),
            fetch(API.historical),
            fetch(API.continents)
        ]);

        globalData = await allRes.json();
        allCountriesData = await countriesRes.json();
        historicalData = await historicalRes.json();
        continentData = await continentsRes.json();

        // Sort countries by cases (descending)
        allCountriesData.sort((a, b) => b.cases - a.cases);
        filteredCountries = [...allCountriesData];

        return true;
    } catch (error) {
        console.error('Error fetching data:', error);
        showError('Failed to load data. Please refresh the page.');
        return false;
    }
}

function showError(message) {
    const loadingScreen = document.getElementById('loading-screen');
    if (loadingScreen) {
        loadingScreen.innerHTML = `
            <div style="text-align:center; padding:40px;">
                <i class="fas fa-exclamation-triangle" style="font-size:3rem; color:#e63946; margin-bottom:20px;"></i>
                <p style="color:#94a3b8; font-size:1.1rem;">${message}</p>
                <button onclick="location.reload()" class="btn btn-primary" style="margin-top:20px;">
                    <i class="fas fa-redo"></i> Retry
                </button>
            </div>
        `;
    }
}

// ============================================
// UPDATE UI
// ============================================

function updateGlobalStats() {
    // Update stat values with animation
    animateValue(document.getElementById('totalCases'), 0, globalData.cases);
    animateValue(document.getElementById('totalDeaths'), 0, globalData.deaths);
    animateValue(document.getElementById('totalRecovered'), 0, globalData.recovered);
    animateValue(document.getElementById('activeCases'), 0, globalData.active);
    animateValue(document.getElementById('criticalCases'), 0, globalData.critical);
    animateValue(document.getElementById('totalTests'), 0, globalData.tests || 0);

    // Update today stats
    document.getElementById('todayCases').innerHTML = `
        <i class="fas fa-arrow-up"></i> +${formatNumber(globalData.todayCases)} today
    `;
    document.getElementById('todayDeaths').innerHTML = `
        <i class="fas fa-arrow-up"></i> +${formatNumber(globalData.todayDeaths)} today
    `;
    document.getElementById('todayRecovered').innerHTML = `
        <i class="fas fa-arrow-up"></i> +${formatNumber(globalData.todayRecovered)} today
    `;

    // Calculate active percentage
    const activePercent = globalData.cases > 0 
        ? ((globalData.active / globalData.cases) * 100).toFixed(1) 
        : 0;
    document.getElementById('activePercent').textContent = activePercent + '%';

    // Update last updated
    document.getElementById('lastUpdated').textContent = formatDate(globalData.updated);
    document.getElementById('countryCount').textContent = allCountriesData.length;
}

// ============================================
// CHARTS
// ============================================

function initCharts() {
    initTrendChart();
    initDistributionChart();
    initContinentChart();
}

function initTrendChart() {
    const ctx = document.getElementById('trendChart').getContext('2d');
    const dates = Object.keys(historicalData.cases);
    const cases = Object.values(historicalData.cases);
    const deaths = Object.values(historicalData.deaths);
    const recovered = Object.values(historicalData.recovered);

    trendChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: dates.map(d => {
                const date = new Date(d);
                return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            }),
            datasets: [{
                label: 'Cases',
                data: cases,
                borderColor: '#e63946',
                backgroundColor: 'rgba(230, 57, 70, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointRadius: 0,
                pointHoverRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: '#1e293b',
                    titleColor: '#fff',
                    bodyColor: '#cbd5e1',
                    borderColor: '#334155',
                    borderWidth: 1,
                    padding: 12,
                    displayColors: false,
                    callbacks: {
                        label: function(context) {
                            return formatNumber(context.parsed.y) + ' cases';
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: { display: false, drawBorder: false },
                    ticks: { color: '#64748b', font: { size: 11 }, maxTicksLimit: 8 }
                },
                y: {
                    grid: { color: 'rgba(51, 65, 85, 0.3)', drawBorder: false },
                    ticks: { 
                        color: '#64748b', 
                        font: { size: 11 },
                        callback: function(value) { return formatCompact(value); }
                    }
                }
            },
            interaction: {
                intersect: false,
                mode: 'index'
            }
        }
    });

    // Tab switching for trend chart
    document.querySelectorAll('.chart-tabs .tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.chart-tabs .tab-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const type = btn.dataset.chart;
            let data, color, bgColor;

            if (type === 'cases') {
                data = cases;
                color = '#e63946';
                bgColor = 'rgba(230, 57, 70, 0.1)';
            } else if (type === 'deaths') {
                data = deaths;
                color = '#6c757d';
                bgColor = 'rgba(108, 117, 125, 0.1)';
            } else {
                data = recovered;
                color = '#2a9d8f';
                bgColor = 'rgba(42, 157, 143, 0.1)';
            }

            trendChartInstance.data.datasets[0].data = data;
            trendChartInstance.data.datasets[0].borderColor = color;
            trendChartInstance.data.datasets[0].backgroundColor = bgColor;
            trendChartInstance.update();
        });
    });
}

function initDistributionChart() {
    const ctx = document.getElementById('distributionChart').getContext('2d');

    distributionChartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Active', 'Recovered', 'Deaths'],
            datasets: [{
                data: [globalData.active, globalData.recovered, globalData.deaths],
                backgroundColor: ['#e9c46a', '#2a9d8f', '#6c757d'],
                borderWidth: 0,
                hoverOffset: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '65%',
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#94a3b8',
                        padding: 15,
                        font: { size: 12 },
                        usePointStyle: true,
                        pointStyle: 'circle'
                    }
                },
                tooltip: {
                    backgroundColor: '#1e293b',
                    titleColor: '#fff',
                    bodyColor: '#cbd5e1',
                    borderColor: '#334155',
                    borderWidth: 1,
                    padding: 12,
                    callbacks: {
                        label: function(context) {
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((context.parsed / total) * 100).toFixed(1);
                            return `${context.label}: ${formatNumber(context.parsed)} (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}

function initContinentChart() {
    const ctx = document.getElementById('continentChart').getContext('2d');

    continentChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: continentData.map(c => c.continent),
            datasets: [{
                label: 'Cases',
                data: continentData.map(c => c.cases),
                backgroundColor: [
                    'rgba(230, 57, 70, 0.8)',
                    'rgba(42, 157, 143, 0.8)',
                    'rgba(233, 196, 106, 0.8)',
                    'rgba(69, 123, 157, 0.8)',
                    'rgba(168, 218, 220, 0.8)',
                    'rgba(230, 57, 70, 0.6)'
                ],
                borderRadius: 6,
                borderSkipped: false
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: '#1e293b',
                    titleColor: '#fff',
                    bodyColor: '#cbd5e1',
                    borderColor: '#334155',
                    borderWidth: 1,
                    padding: 12,
                    callbacks: {
                        label: function(context) {
                            return formatNumber(context.parsed.y) + ' cases';
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: { display: false, drawBorder: false },
                    ticks: { color: '#64748b', font: { size: 10 } }
                },
                y: {
                    grid: { color: 'rgba(51, 65, 85, 0.3)', drawBorder: false },
                    ticks: { 
                        color: '#64748b', 
                        font: { size: 10 },
                        callback: function(value) { return formatCompact(value); }
                    }
                }
            }
        }
    });
}

// ============================================
// COUNTRIES TABLE
// ============================================

function renderTable() {
    const tbody = document.getElementById('tableBody');
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    const pageData = filteredCountries.slice(start, end);

    tbody.innerHTML = pageData.map((country, index) => `
        <tr>
            <td><img src="${country.countryInfo.flag}" alt="${country.country}" class="country-flag"></td>
            <td>
                <div class="country-name">
                    <img src="${country.countryInfo.flag}" alt="${country.country}" class="country-flag" style="width:24px;height:16px;">
                    <span>${country.country}</span>
                </div>
            </td>
            <td>${formatNumber(country.cases)}</td>
            <td>${formatNumber(country.deaths)}</td>
            <td>${formatNumber(country.recovered)}</td>
            <td>${formatNumber(country.active)}</td>
            <td>${formatNumber(country.tests)}</td>
            <td>${formatNumber(country.population)}</td>
            <td>
                <button class="view-btn" onclick="openCountryModal(${country.countryInfo.iso2 ? "'" + country.countryInfo.iso2 + "'" : "null"}, '${country.country}')">
                    <i class="fas fa-eye"></i> View
                </button>
            </td>
        </tr>
    `).join('');

    renderPagination();
}

function renderPagination() {
    const totalPages = Math.ceil(filteredCountries.length / itemsPerPage);
    const pagination = document.getElementById('pagination');

    let html = '';

    // Previous button
    html += `<button class="page-btn" ${currentPage === 1 ? 'disabled' : ''} onclick="changePage(${currentPage - 1})">
        <i class="fas fa-chevron-left"></i>
    </button>`;

    // Page numbers
    const maxVisible = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    let endPage = Math.min(totalPages, startPage + maxVisible - 1);

    if (endPage - startPage < maxVisible - 1) {
        startPage = Math.max(1, endPage - maxVisible + 1);
    }

    if (startPage > 1) {
        html += `<button class="page-btn" onclick="changePage(1)">1</button>`;
        if (startPage > 2) html += `<span class="page-btn" disabled>...</span>`;
    }

    for (let i = startPage; i <= endPage; i++) {
        html += `<button class="page-btn ${i === currentPage ? 'active' : ''}" onclick="changePage(${i})">${i}</button>`;
    }

    if (endPage < totalPages) {
        if (endPage < totalPages - 1) html += `<span class="page-btn" disabled>...</span>`;
        html += `<button class="page-btn" onclick="changePage(${totalPages})">${totalPages}</button>`;
    }

    // Next button
    html += `<button class="page-btn" ${currentPage === totalPages ? 'disabled' : ''} onclick="changePage(${currentPage + 1})">
        <i class="fas fa-chevron-right"></i>
    </button>`;

    pagination.innerHTML = html;
}

function changePage(page) {
    currentPage = page;
    renderTable();
    document.getElementById('countries').scrollIntoView({ behavior: 'smooth' });
}

function filterCountries(query) {
    query = query.toLowerCase();
    filteredCountries = allCountriesData.filter(c => 
        c.country.toLowerCase().includes(query)
    );
    currentPage = 1;
    renderTable();
}

function filterByRisk(level) {
    if (level === 'all') {
        filteredCountries = [...allCountriesData];
    } else {
        const maxCases = Math.max(...allCountriesData.map(c => c.casesPerOneMillion || 0));
        filteredCountries = allCountriesData.filter(c => {
            const ratio = (c.casesPerOneMillion || 0) / maxCases;
            if (level === 'high') return ratio > 0.5;
            if (level === 'medium') return ratio > 0.1 && ratio <= 0.5;
            if (level === 'low') return ratio <= 0.1;
        });
    }
    currentPage = 1;
    renderTable();
}

// ============================================
// TOP COUNTRIES
// ============================================

function renderTopCountries() {
    const container = document.getElementById('topCountries');
    const top5 = allCountriesData.slice(0, 5);

    container.innerHTML = top5.map((country, index) => `
        <div class="top-country-card" data-aos="fade-up" data-delay="${index * 100}">
            <div class="top-country-rank">#${index + 1}</div>
            <div class="top-country-header">
                <img src="${country.countryInfo.flag}" alt="${country.country}">
                <div>
                    <h3>${country.country}</h3>
                    <span>${country.continent}</span>
                </div>
            </div>
            <div class="top-country-stats">
                <div class="top-country-stat">
                    <div class="top-country-stat-label">Cases</div>
                    <div class="top-country-stat-value cases">${formatCompact(country.cases)}</div>
                </div>
                <div class="top-country-stat">
                    <div class="top-country-stat-label">Deaths</div>
                    <div class="top-country-stat-value deaths">${formatCompact(country.deaths)}</div>
                </div>
                <div class="top-country-stat">
                    <div class="top-country-stat-label">Recovered</div>
                    <div class="top-country-stat-value recovered">${formatCompact(country.recovered)}</div>
                </div>
                <div class="top-country-stat">
                    <div class="top-country-stat-label">Active</div>
                    <div class="top-country-stat-value active">${formatCompact(country.active)}</div>
                </div>
            </div>
        </div>
    `).join('');
}

// ============================================
// COUNTRY MODAL
// ============================================

async function openCountryModal(iso2, countryName) {
    const modal = document.getElementById('countryModal');
    const country = allCountriesData.find(c => c.country === countryName);

    if (!country) return;

    // Populate modal data
    document.getElementById('modalFlag').src = country.countryInfo.flag;
    document.getElementById('modalCountry').textContent = country.country;
    document.getElementById('modalContinent').textContent = country.continent;
    document.getElementById('modalCases').textContent = formatNumber(country.cases);
    document.getElementById('modalDeaths').textContent = formatNumber(country.deaths);
    document.getElementById('modalRecovered').textContent = formatNumber(country.recovered);
    document.getElementById('modalActive').textContent = formatNumber(country.active);
    document.getElementById('modalCritical').textContent = formatNumber(country.critical);
    document.getElementById('modalTests').textContent = formatNumber(country.tests);

    modal.classList.add('active');
    document.body.style.overflow = 'hidden';

    // Fetch and render historical chart for this country
    try {
        const res = await fetch(`https://disease.sh/v3/covid-19/historical/${iso2 || countryName}?lastdays=30`);
        const data = await res.json();

        if (data.timeline) {
            renderModalChart(data.timeline);
        } else {
            // Fallback to global historical if country data not available
            renderModalChart(historicalData);
        }
    } catch (e) {
        renderModalChart(historicalData);
    }
}

function renderModalChart(timeline) {
    const ctx = document.getElementById('modalChart').getContext('2d');
    const dates = Object.keys(timeline.cases);
    const cases = Object.values(timeline.cases);

    if (modalChartInstance) {
        modalChartInstance.destroy();
    }

    modalChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: dates.map(d => {
                const date = new Date(d);
                return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            }),
            datasets: [{
                label: 'Cases',
                data: cases,
                borderColor: '#e63946',
                backgroundColor: 'rgba(230, 57, 70, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointRadius: 0,
                pointHoverRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: '#1e293b',
                    titleColor: '#fff',
                    bodyColor: '#cbd5e1',
                    borderColor: '#334155',
                    borderWidth: 1,
                    padding: 12,
                    callbacks: {
                        label: function(context) {
                            return formatNumber(context.parsed.y) + ' cases';
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: { display: false, drawBorder: false },
                    ticks: { color: '#64748b', font: { size: 11 }, maxTicksLimit: 8 }
                },
                y: {
                    grid: { color: 'rgba(51, 65, 85, 0.3)', drawBorder: false },
                    ticks: { 
                        color: '#64748b', 
                        font: { size: 11 },
                        callback: function(value) { return formatCompact(value); }
                    }
                }
            }
        }
    });
}

function closeModal() {
    const modal = document.getElementById('countryModal');
    modal.classList.remove('active');
    document.body.style.overflow = '';
}

// ============================================
// NAVIGATION & SCROLL
// ============================================

function initNavigation() {
    const navbar = document.getElementById('navbar');
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('navLinks');
    const scrollTop = document.getElementById('scrollTop');
    const navLinkItems = document.querySelectorAll('.nav-links a');

    // Navbar scroll effect
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
            scrollTop.classList.add('visible');
        } else {
            navbar.classList.remove('scrolled');
            scrollTop.classList.remove('visible');
        }

        // Active section highlighting
        const sections = document.querySelectorAll('section[id]');
        sections.forEach(section => {
            const rect = section.getBoundingClientRect();
            if (rect.top <= 100 && rect.bottom >= 100) {
                navLinkItems.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === '#' + section.id) {
                        link.classList.add('active');
                    }
                });
            }
        });
    });

    // Mobile menu toggle
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navLinks.classList.toggle('active');
    });

    // Close mobile menu on link click
    navLinkItems.forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navLinks.classList.remove('active');
        });
    });

    // Scroll to top
    scrollTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// ============================================
// SEARCH & FILTERS
// ============================================

function initSearch() {
    const searchInput = document.getElementById('countrySearch');
    searchInput.addEventListener('input', (e) => {
        filterCountries(e.target.value);
    });

    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            filterByRisk(btn.dataset.filter);
        });
    });
}

// ============================================
// NEWSLETTER
// ============================================

function initNewsletter() {
    const form = document.getElementById('newsletterForm');
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = form.querySelector('input').value;
        alert('Thank you for subscribing with: ' + email + '\n\n(This is a demo - no actual subscription is made)');
        form.reset();
    });
}

// ============================================
// MODAL EVENTS
// ============================================

function initModal() {
    const modal = document.getElementById('countryModal');
    const closeBtn = document.getElementById('modalClose');

    closeBtn.addEventListener('click', closeModal);

    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
    });
}

// ============================================
// GSAP ANIMATIONS
// ============================================

function initAnimations() {
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);

        // Animate stat cards
        gsap.utils.toArray('.stat-card').forEach((card, i) => {
            gsap.from(card, {
                scrollTrigger: {
                    trigger: card,
                    start: 'top 85%',
                    toggleActions: 'play none none none'
                },
                y: 50,
                opacity: 0,
                duration: 0.6,
                delay: i * 0.1,
                ease: 'power3.out'
            });
        });

        // Animate chart cards
        gsap.utils.toArray('.chart-card').forEach((card, i) => {
            gsap.from(card, {
                scrollTrigger: {
                    trigger: card,
                    start: 'top 85%'
                },
                y: 40,
                opacity: 0,
                duration: 0.6,
                delay: i * 0.15,
                ease: 'power3.out'
            });
        });

        // Animate prevention cards
        gsap.utils.toArray('.prevention-card').forEach((card, i) => {
            gsap.from(card, {
                scrollTrigger: {
                    trigger: card,
                    start: 'top 85%'
                },
                y: 40,
                opacity: 0,
                duration: 0.5,
                delay: i * 0.1,
                ease: 'power3.out'
            });
        });
    }
}

// ============================================
// AUTO REFRESH
// ============================================

function startAutoRefresh() {
    // Refresh data every 5 minutes
    setInterval(async () => {
        const success = await fetchAllData();
        if (success) {
            updateGlobalStats();
            renderTable();
            renderTopCountries();

            // Update charts
            if (trendChartInstance) {
                trendChartInstance.data.datasets[0].data = Object.values(historicalData.cases);
                trendChartInstance.update();
            }
            if (distributionChartInstance) {
                distributionChartInstance.data.datasets[0].data = [
                    globalData.active, globalData.recovered, globalData.deaths
                ];
                distributionChartInstance.update();
            }
            if (continentChartInstance) {
                continentChartInstance.data.datasets[0].data = continentData.map(c => c.cases);
                continentChartInstance.update();
            }
        }
    }, 300000); // 5 minutes
}

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', async () => {
    // Initialize all event listeners
    initNavigation();
    initSearch();
    initNewsletter();
    initModal();

    // Fetch data
    const success = await fetchAllData();

    if (success) {
        // Hide loading screen
        setTimeout(() => {
            document.getElementById('loading-screen').classList.add('hidden');
        }, 1500);

        // Update UI
        updateGlobalStats();
        initCharts();
        renderTable();
        renderTopCountries();
        initAnimations();
        startAutoRefresh();
    }
});
