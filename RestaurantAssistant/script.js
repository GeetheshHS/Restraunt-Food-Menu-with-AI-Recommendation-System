// Menu data is loaded from menu.js

// State
const state = {
    cart: [],
    currentView: 'home', // home, menu, bill
    userPreferences: {},
    conversationHistory: []
};

// DOM Elements
const chatHistory = document.getElementById('chat-history');
const visualContent = document.getElementById('visual-content');
const chatForm = document.getElementById('chat-form');
const userInput = document.getElementById('user-input');
const quickActions = document.getElementById('quick-actions');
const cartCount = document.getElementById('cart-count');
const viewCartBtn = document.getElementById('view-cart-btn');
const modal = document.getElementById('modal');
const modalBody = document.getElementById('modal-body');
const closeModalBtn = document.getElementById('close-modal');

// --- Initialization ---

function init() {
    addBotMessage(conversationStarters.greeting);
    setQuickActions([
        { label: "Explore Menu", action: "explore_menu" },
        { label: "Help me choose", action: "help_choose" }
    ]);
}

// --- Chat Interface ---

function addBotMessage(text) {
    const msgDiv = document.createElement('div');
    msgDiv.className = 'message bot';
    msgDiv.innerHTML = `<span class="message-label">AI Assistant</span>${text}`;
    chatHistory.appendChild(msgDiv);
    chatHistory.scrollTop = chatHistory.scrollHeight;
}

function addUserMessage(text) {
    const msgDiv = document.createElement('div');
    msgDiv.className = 'message user';
    msgDiv.innerHTML = `<span class="message-label">You</span>${text}`;
    chatHistory.appendChild(msgDiv);
    chatHistory.scrollTop = chatHistory.scrollHeight;
}

function setQuickActions(actions) {
    quickActions.innerHTML = '';
    actions.forEach(act => {
        const btn = document.createElement('button');
        btn.className = 'quick-btn';
        btn.innerText = act.label;
        btn.onclick = () => handleAction(act.action, act.payload);
        quickActions.appendChild(btn);
    });
}

// --- Logic & handlers ---

chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = userInput.value.trim();
    if (!text) return;

    addUserMessage(text);
    userInput.value = '';
    processUserText(text);
});

viewCartBtn.addEventListener('click', () => {
    if (state.cart.length === 0) {
        addBotMessage("Your cart is currently empty. Would you like to see the menu?");
    } else {
        showBillPreview();
    }
});

closeModalBtn.addEventListener('click', () => {
    modal.close();
});

function handleAction(action, payload) {
    if (action === 'explore_menu') {
        addUserMessage("I'd like to explore the menu.");
        renderMenu(menuItems);
        addBotMessage(conversationStarters.explore);
        setQuickActions([
            { label: "Show Veg", action: "filter_menu", payload: "Veg" },
            { label: "Show Non-Veg", action: "filter_menu", payload: "Non-Veg" },
            { label: "Set Budget", action: "show_budget_options" }
        ]);
    } else if (action === 'help_choose') {
        addUserMessage("Help me choose.");
        addBotMessage(conversationStarters.assist);
        setQuickActions([
            { label: "I'm hungry", action: "intent_hungry" },
            { label: "Something light", action: "intent_light" },
            { label: "Spicy food", action: "intent_spicy" }
        ]);
    } else if (action === 'filter_menu') {
        const tag = payload;
        const filtered = menuItems.filter(m => m.tags.includes(tag) || m.category === tag);
        renderMenu(filtered);
        addBotMessage(`Here are our ${tag} options.`);
    } else if (action === 'show_budget_options') {
        addUserMessage("I have a specific budget.");
        addBotMessage(conversationStarters.budget_ask);
        // Create Dropdown UI in Chat Area
        showBudgetDropdownUI();
    } else if (action === 'set_budget_filter') {
        const limit = payload;
        const filtered = menuItems.filter(m => m.price <= limit);
        renderMenu(filtered);
        addBotMessage(`I've filtered dishes under ₹${limit}.`);
        // Reset actions
        setQuickActions([
            { label: "Show All", action: "explore_menu" }
        ]);
    } else if (action === 'intent_hungry') {
        const heavy = menuItems.filter(m => m.calories > 500);
        renderMenu(heavy);
        addBotMessage("Got it! Here are some filling options for a hearty appetite.");
    } else if (action === 'intent_spicy') {
        const spicy = menuItems.filter(m => m.spiciness === 'Spicy' || m.spiciness === 'Medium' || m.spiciness === 'Extra Spicy');
        renderMenu(spicy);
        addBotMessage("Adding some heat! Here are our spicy recommendations.");
    } else if (action === 'intent_light') {
        const light = menuItems.filter(m => m.calories < 400);
        renderMenu(light);
        addBotMessage("Here are some lighter, low-calorie options.");
    } else if (action === 'pay_upi' || action === 'pay_card') {
        completePayment(action === 'pay_upi' ? 'UPI' : 'Card');
    }
}

function showBudgetDropdownUI() {
    const container = document.createElement('div');
    container.className = 'budget-select-container';

    const select = document.createElement('select');
    select.className = 'budget-select';
    const ranges = [200, 300, 400, 500, 600, 700, 800, 900, 1000];

    select.innerHTML = '<option value="" disabled selected>Select Max Price</option>';
    ranges.forEach(r => {
        select.innerHTML += `<option value="${r}">Under ₹${r}</option>`;
    });

    const btn = document.createElement('button');
    btn.className = 'confirm-btn';
    btn.innerText = 'Apply';
    btn.onclick = () => {
        if (select.value) handleAction('set_budget_filter', parseInt(select.value));
    };

    container.appendChild(select);
    container.appendChild(btn);

    // Append to chat history simply as a UI element
    const msgDiv = document.createElement('div');
    msgDiv.className = 'message bot';
    msgDiv.appendChild(container);
    chatHistory.appendChild(msgDiv);
    chatHistory.scrollTop = chatHistory.scrollHeight;
}

function processUserText(text) {
    const lower = text.toLowerCase();
    const budgetMatch = lower.match(/under\s?(\d+)/) || lower.match(/budget.*?(\d+)/);
    if (budgetMatch) {
        const limit = parseInt(budgetMatch[1]);
        const filtered = menuItems.filter(m => m.price <= limit);
        renderMenu(filtered);
        addBotMessage(`I found ${filtered.length} items within your budget of ₹${limit}.`);
        return;
    }
    if (lower.includes('veg') && !lower.includes('non')) {
        handleAction('filter_menu', 'Veg');
        return;
    }
    if (lower.includes('non-veg') || lower.includes('chicken') || lower.includes('meat')) {
        handleAction('filter_menu', 'Non-Veg');
        return;
    }
    if (lower.includes('spicy')) {
        handleAction('intent_spicy');
        return;
    }
    if (lower === 'yes' || lower === 'yeah') {
        addBotMessage("Great! Let me know if you need specific recommendations.");
        return;
    }
    if (lower === 'no' || lower === 'nope') {
        addBotMessage("No problem. Browsing is free!");
        return;
    }
    if (lower.includes('bill') || lower.includes('check') || lower.includes('payment')) {
        if (state.cart.length === 0) {
            addBotMessage("You haven't ordered anything yet!");
        } else {
            showBillPreview();
            addBotMessage("Here is your bill. How would you like to pay?");
            setQuickActions([
                { label: "Pay with UPI", action: "pay_upi" },
                { label: "Pay with Card", action: "pay_card" }
            ]);
        }
        return;
    }
    const searchResults = menuItems.filter(m =>
        m.name.toLowerCase().includes(lower) ||
        m.description.toLowerCase().includes(lower)
    );
    if (searchResults.length > 0) {
        renderMenu(searchResults);
        addBotMessage(`I found these items matching "${text}".`);
    } else {
        addBotMessage("I'm not sure I understood. You can ask for menu, budget options, or specific tastes!");
    }
}

function renderMenu(items) {
    visualContent.innerHTML = '';
    const grid = document.createElement('div');
    grid.className = 'menu-grid';

    if (items.length === 0) {
        visualContent.innerHTML = `<div class="placeholder-visual"><p>No items found matching your criteria.</p></div>`;
        return;
    }

    items.forEach(item => {
        const card = document.createElement('div');
        card.className = 'menu-card';

        // Diet Color Code
        let dietClass = 'type-veg';
        if (item.tags.includes('Non-Veg')) dietClass = 'type-non-veg';
        else if (item.tags.includes('Vegan')) dietClass = 'type-vegan';

        // Image handling
        const imgHtml = item.image ? `<img src="${item.image}" alt="${item.name}" class="card-image">` : `<i class="fa-solid fa-bowl-food card-icon"></i>`;

        card.innerHTML = `
            <div class="card-header">
                ${imgHtml}
                <span class="diet-badge ${dietClass}">${item.tags[0]}</span>
            </div>
            <div class="card-body">
                <div class="dish-title">${item.name}</div>
                <div class="dish-desc">${item.description}</div>
                <div class="dish-meta">
                    <span>${item.calories} kcal</span>
                    <span>${item.prepTime}</span>
                </div>
            </div>
            <div class="card-footer">
                <span class="price">₹${item.price}</span>
                <button class="add-btn" data-id="${item.id}">Add +</button>
            </div>
        `;

        card.querySelector('.add-btn').addEventListener('click', () => addToCart(item));
        grid.appendChild(card);
    });

    visualContent.appendChild(grid);
}

function addToCart(item) {
    state.cart.push(item);
    updateCartCount();

    const total = state.cart.reduce((sum, i) => sum + i.price, 0);
    const cals = state.cart.reduce((sum, i) => sum + i.calories, 0);

    addBotMessage(`Added <b>${item.name}</b> (₹${item.price}).<br>Total: ₹${total} | ${cals} kcal.<br>Would you like anything else?`);
}

function updateCartCount() {
    cartCount.innerText = state.cart.length;
    // Animate badge
    cartCount.style.transform = 'scale(1.2)';
    setTimeout(() => cartCount.style.transform = 'scale(1)', 200);
}

function showBillPreview() {
    // Generate Bill HTML
    const subtotal = state.cart.reduce((sum, i) => sum + i.price, 0);
    const tax = Math.round(subtotal * 0.05); // 5% GST
    const final = subtotal + tax;

    let itemsHtml = state.cart.map(item => `
        <div class="bill-item">
            <span>${item.name}</span>
            <span>₹${item.price}</span>
        </div>
    `).join('');

    const template = `
        <div class="bill-container">
            <div class="bill-header">
                <h2>Bill Summary</h2>
                <p>Table #4</p>
            </div>
            <div class="bill-body">
                ${itemsHtml}
            </div>
            <div style="border-top:1px solid #ccc; margin: 10px 0;"></div>
            <div class="bill-item">
                <span>Subtotal</span>
                <span>₹${subtotal}</span>
            </div>
            <div class="bill-item">
                <span>Tax (5%)</span>
                <span>₹${tax}</span>
            </div>
            <div class="bill-total">
                <span>Total Payable</span>
                <span>₹${final}</span>
            </div>
            <div style="margin-top:20px; text-align:center;">
                <p>Select Payment Method:</p>
                <div style="display:flex; gap:10px; justify-content:center; margin-top:10px;">
                    <button class="quick-btn" id="pay-upi">UPI</button>
                    <button class="quick-btn" id="pay-card">Card</button>
                </div>
            </div>
        </div>
    `;

    renderVisualHtml(template);

    // Bind payment buttons inside the rendered view
    document.getElementById('pay-upi').onclick = () => completePayment('UPI');
    document.getElementById('pay-card').onclick = () => completePayment('Card');
}

function renderVisualHtml(html) {
    visualContent.innerHTML = html;
}

function completePayment(method) {
    visualContent.innerHTML = `
        <div class="placeholder-visual">
            <i class="fa-regular fa-circle-check fa-4x" style="color:#22c55e; margin-bottom:20px;"></i>
            <h2>Payment Successful!</h2>
            <p>Paid via ${method}</p>
            <p style="margin-top:20px; font-style:italic;">"${conversationStarters.exit}"</p>
            <button class="quick-btn" onclick="location.reload()" style="margin-top:30px;">Start New Order</button>
        </div>
    `;
    addBotMessage(`Payment received via ${method}. Thank you for dining with us!`);
    state.cart = [];
    updateCartCount();
}

// Start
init();
