// Hardcoded token prices list as fallback database in case the network fetch fails
const FALLBACK_PRICES = [
  {"currency":"BLUR","date":"2023-08-29T07:10:40.000Z","price":0.20811525423728813},
  {"currency":"bNEO","date":"2023-08-29T07:10:50.000Z","price":7.1282679},
  {"currency":"BUSD","date":"2023-08-29T07:10:40.000Z","price":0.999183113},
  {"currency":"USD","date":"2023-08-29T07:10:30.000Z","price":1},
  {"currency":"ETH","date":"2023-08-29T07:10:52.000Z","price":1645.9337373737374},
  {"currency":"GMX","date":"2023-08-29T07:10:40.000Z","price":36.345114372881355},
  {"currency":"STEVMOS","date":"2023-08-29T07:10:40.000Z","price":0.07276706779661017},
  {"currency":"LUNA","date":"2023-08-29T07:10:40.000Z","price":0.40955638983050846},
  {"currency":"RATOM","date":"2023-08-29T07:10:40.000Z","price":10.250918915254237},
  {"currency":"STRD","date":"2023-08-29T07:10:40.000Z","price":0.7386553389830508},
  {"currency":"EVMOS","date":"2023-08-29T07:10:40.000Z","price":0.06246181355932203},
  {"currency":"IBCX","date":"2023-08-29T07:10:40.000Z","price":41.26811355932203},
  {"currency":"IRIS","date":"2023-08-29T07:10:40.000Z","price":0.0177095593220339},
  {"currency":"ampLUNA","date":"2023-08-29T07:10:40.000Z","price":0.49548589830508477},
  {"currency":"KUJI","date":"2023-08-29T07:10:45.000Z","price":0.675},
  {"currency":"STOSMO","date":"2023-08-29T07:10:45.000Z","price":0.431318},
  {"currency":"USDC","date":"2023-08-29T07:10:40.000Z","price":0.9998782611186441},
  {"currency":"axlUSDC","date":"2023-08-29T07:10:40.000Z","price":0.989832},
  {"currency":"ATOM","date":"2023-08-29T07:10:50.000Z","price":7.186657333333334},
  {"currency":"STATOM","date":"2023-08-29T07:10:45.000Z","price":8.512162050847458},
  {"currency":"OSMO","date":"2023-08-29T07:10:50.000Z","price":0.3772974333333333},
  {"currency":"rSWTH","date":"2023-08-29T07:10:40.000Z","price":0.00408771},
  {"currency":"STLUNA","date":"2023-08-29T07:10:40.000Z","price":0.44232210169491526},
  {"currency":"LSI","date":"2023-08-29T07:10:50.000Z","price":67.69661525423729},
  {"currency":"OKB","date":"2023-08-29T07:10:40.000Z","price":42.97562059322034},
  {"currency":"OKT","date":"2023-08-29T07:10:40.000Z","price":13.561577966101694},
  {"currency":"SWTH","date":"2023-08-29T07:10:45.000Z","price":0.004039850455012084},
  {"currency":"USC","date":"2023-08-29T07:10:40.000Z","price":0.994},
  {"currency":"WBTC","date":"2023-08-29T07:10:52.000Z","price":26002.82202020202},
  {"currency":"wstETH","date":"2023-08-29T07:10:40.000Z","price":1872.2579742372882},
  {"currency":"YieldUSD","date":"2023-08-29T07:10:40.000Z","price":1.0290847966101695},
  {"currency":"ZIL","date":"2023-08-29T07:10:50.000Z","price":0.01651813559322034}
];

let tokenPrices = {};
let fromCurrency = "ETH";
let toCurrency = "USDC";

// Elements
const fromSelect = document.getElementById("from-currency-select");
const toSelect = document.getElementById("to-currency-select");
const fromList = document.getElementById("from-options-list");
const toList = document.getElementById("to-options-list");
const inputAmount = document.getElementById("input-amount");
const outputAmount = document.getElementById("output-amount");
const fromUsdVal = document.getElementById("from-usd-val");
const toUsdVal = document.getElementById("to-usd-val");
const rateInfo = document.getElementById("rate-info");
const rateText = rateInfo.querySelector(".rate-text");
const switchBtn = document.getElementById("switch-currencies");
const swapBtn = document.getElementById("swap-button");
const spinner = document.getElementById("spinner");
const errorMessage = document.getElementById("error-message");
const successMessage = document.getElementById("success-message");
const themeToggle = document.getElementById("theme-toggle");

// Initialize application
async function init() {
  await fetchPrices();
  renderDropdowns();
  setupEventListeners();
  updateCalculations();
}

// Fetch rates from the API endpoint, fall back if network offline or blocked
async function fetchPrices() {
  try {
    const response = await fetch("https://interview.switcheo.com/prices.json");
    if (!response.ok) throw new Error("Network response error");
    const data = await response.json();
    processPrices(data);
  } catch (error) {
    console.warn("Failed to fetch live prices, using fallback local prices database:", error);
    processPrices(FALLBACK_PRICES);
  }
}

// Process price data to keep the most recent price per token
function processPrices(data) {
  tokenPrices = {};
  data.forEach(item => {
    // Keep the latest date value if there are duplicates
    if (!tokenPrices[item.currency] || new Date(item.date) > new Date(tokenPrices[item.currency].date)) {
      tokenPrices[item.currency] = {
        price: item.price,
        date: item.date
      };
    }
  });
}

// Render option items inside custom selects
function renderDropdowns() {
  generateOptions(fromList, "from");
  generateOptions(toList, "to");
}

function generateOptions(container, type) {
  container.innerHTML = "";
  const sortedCurrencies = Object.keys(tokenPrices).sort();

  sortedCurrencies.forEach(symbol => {
    const price = tokenPrices[symbol].price;
    const option = document.createElement("div");
    option.className = "option-item";
    option.dataset.symbol = symbol;

    if ((type === "from" && symbol === fromCurrency) || (type === "to" && symbol === toCurrency)) {
      option.classList.add("selected");
    }

    option.innerHTML = `
      <div class="option-left">
        <img class="token-icon" src="https://raw.githubusercontent.com/Switcheo/token-icons/main/tokens/${symbol}.svg" alt="${symbol}" onerror="this.src='https://raw.githubusercontent.com/Switcheo/token-icons/main/tokens/USD.svg'">
        <span>${symbol}</span>
      </div>
      <div class="option-price">$${price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })}</div>
    `;

    option.addEventListener("click", () => {
      selectCurrency(symbol, type);
    });

    container.appendChild(option);
  });
}

// Handle selection of a currency
function selectCurrency(symbol, type) {
  if (type === "from") {
    fromCurrency = symbol;
    updateTriggerDisplay(fromSelect, symbol);
  } else {
    toCurrency = symbol;
    updateTriggerDisplay(toSelect, symbol);
  }

  // Update selected class in option lists
  const list = type === "from" ? fromList : toList;
  list.querySelectorAll(".option-item").forEach(item => {
    if (item.dataset.symbol === symbol) {
      item.classList.add("selected");
    } else {
      item.classList.remove("selected");
    }
  });

  closeAllDropdowns();
  updateCalculations();
}

function updateTriggerDisplay(selectEl, symbol) {
  const img = selectEl.querySelector(".token-icon");
  const span = selectEl.querySelector(".token-symbol");
  img.src = `https://raw.githubusercontent.com/Switcheo/token-icons/main/tokens/${symbol}.svg`;
  img.alt = symbol;
  span.textContent = symbol;
}

// Perform rate updates and conversion outputs
function updateCalculations() {
  const inputVal = parseFloat(inputAmount.value);
  
  if (isNaN(inputVal) || inputVal <= 0) {
    outputAmount.value = "";
    fromUsdVal.textContent = "~$0.00";
    toUsdVal.textContent = "~$0.00";
    rateInfo.classList.add("hidden");
    return;
  }

  const fromPrice = tokenPrices[fromCurrency]?.price || 0;
  const toPrice = tokenPrices[toCurrency]?.price || 0;

  if (fromPrice === 0 || toPrice === 0) return;

  // Calculate output amount
  const result = (inputVal * fromPrice) / toPrice;
  outputAmount.value = result.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 });

  // Update approximate USD values
  fromUsdVal.textContent = `~$${(inputVal * fromPrice).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  toUsdVal.textContent = `~$${(result * toPrice).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  // Update exchange rate label box
  const exchangeRate = fromPrice / toPrice;
  rateText.textContent = `1 ${fromCurrency} = ${exchangeRate.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })} ${toCurrency}`;
  rateInfo.classList.remove("hidden");
}

// Setup events
function setupEventListeners() {
  // Input change updates output
  inputAmount.addEventListener("input", updateCalculations);

  // Dropdown open/close
  setupDropdownTrigger(fromSelect);
  setupDropdownTrigger(toSelect);

  // Search filter
  setupDropdownSearch(fromSelect, fromList);
  setupDropdownSearch(toSelect, toList);

  // Close dropdowns on outside click
  document.addEventListener("click", (e) => {
    if (!fromSelect.contains(e.target) && !toSelect.contains(e.target)) {
      closeAllDropdowns();
    }
  });

  // Swap currencies action
  switchBtn.addEventListener("click", () => {
    const temp = fromCurrency;
    selectCurrency(toCurrency, "from");
    selectCurrency(temp, "to");
  });

  // Confirm Swap Form submit handling
  document.getElementById("swap-form").addEventListener("submit", handleSwapConfirm);

  // Theme Toggler
  themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("light-mode");
    const icon = themeToggle.querySelector("i");
    if (document.body.classList.contains("light-mode")) {
      icon.className = "fa-solid fa-sun";
    } else {
      icon.className = "fa-solid fa-moon";
    }
  });
}

function setupDropdownTrigger(selectEl) {
  const trigger = selectEl.querySelector(".select-trigger");
  trigger.addEventListener("click", (e) => {
    e.stopPropagation();
    const isActive = selectEl.classList.contains("active");
    closeAllDropdowns();
    if (!isActive) {
      selectEl.classList.add("active");
      const searchInp = selectEl.querySelector(".search-input");
      searchInp.value = "";
      searchInp.focus();
      // Reset filtering
      filterOptions(selectEl.querySelector(".options-list"), "");
    }
  });
}

function setupDropdownSearch(selectEl, listEl) {
  const searchInput = selectEl.querySelector(".search-input");
  searchInput.addEventListener("input", (e) => {
    filterOptions(listEl, e.target.value);
  });
}

function filterOptions(listEl, query) {
  const items = listEl.querySelectorAll(".option-item");
  const cleanQuery = query.toLowerCase().trim();
  
  items.forEach(item => {
    const symbol = item.dataset.symbol.toLowerCase();
    if (symbol.includes(cleanQuery)) {
      item.classList.remove("hidden");
    } else {
      item.classList.add("hidden");
    }
  });
}

function closeAllDropdowns() {
  fromSelect.classList.remove("active");
  toSelect.classList.remove("active");
}

// Handle form submissions & validations
function handleSwapConfirm(e) {
  e.preventDefault();
  
  hideAlerts();
  
  const val = parseFloat(inputAmount.value);
  
  // Validation checks
  if (isNaN(val) || val <= 0) {
    showAlert(errorMessage, "Please enter a valid amount greater than 0");
    return;
  }

  if (fromCurrency === toCurrency) {
    showAlert(errorMessage, "Source and destination currencies must be different");
    return;
  }

  // Visual feedback: Start swap process loading simulation
  swapBtn.disabled = true;
  inputAmount.disabled = true;
  spinner.classList.remove("hidden");
  swapBtn.querySelector("span").textContent = "SWAPPING...";

  setTimeout(() => {
    // End loading simulation
    spinner.classList.add("hidden");
    swapBtn.disabled = false;
    inputAmount.disabled = false;
    swapBtn.querySelector("span").textContent = "CONFIRM SWAP";
    
    // Show success message
    showAlert(successMessage, `Successfully swapped ${val} ${fromCurrency} to ${outputAmount.value} ${toCurrency}!`);
    
    // Reset inputs
    inputAmount.value = "";
    updateCalculations();
  }, 1500);
}

function showAlert(element, text) {
  element.querySelector(".text").textContent = text;
  element.classList.remove("hidden");
}

function hideAlerts() {
  errorMessage.classList.add("hidden");
  successMessage.classList.add("hidden");
}

// Start
init();
