// Smooth scrolling
document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
});

// Image hover swap
document.querySelectorAll('.pie-img').forEach(img => {
    img.addEventListener('mouseover', function() {
        this.src = this.getAttribute('data-hover');
    });
    img.addEventListener('mouseout', function() {
        this.src = this.getAttribute('data-src');
    });
});

// Quantity selectors
document.querySelectorAll('.menu-item').forEach(item => {
    const minus = item.querySelector('.minus');
    const plus = item.querySelector('.plus');
    const value = item.querySelector('.qty-value');

    plus.addEventListener('click', function() {
        value.textContent = parseInt(value.textContent) + 1;
    });

    minus.addEventListener('click', function() {
        if (parseInt(value.textContent) > 0) {
            value.textContent = parseInt(value.textContent) - 1;
        }
    });
});

// Calendar
flatpickr("#datepicker", {
    minDate: new Date().fp_incr(3),
    dateFormat: "D, d M Y",
    disableMobile: true
});

// Basket
let basket = [];

function updateBasketCount() {
    const total = basket.reduce((sum, i) => sum + i.qty, 0);
    document.getElementById('basket-count').textContent = total;
}

function openBasket() {
    const itemsDiv = document.getElementById('basket-items');
    itemsDiv.innerHTML = '';
    let total = 0;
    let totalPies = 0;

    if (basket.length === 0) {
        itemsDiv.innerHTML = '<p style="color:#555; margin: 20px 0">Your basket is empty!</p>';
    } else {
        basket.forEach(item => {
            const subtotal = item.price * item.qty;
            total += subtotal;
            totalPies += item.qty;
            itemsDiv.innerHTML += `
                <div class="basket-item-row">
                    <span>${item.qty}x ${item.name}</span>
                    <span>N$${subtotal}</span>
                </div>
            `;
        });
    }

    document.getElementById('basket-total').textContent = `N$${total}`;
    document.getElementById('basket-pie-count').textContent = totalPies;
    document.getElementById('basket-popup').style.display = 'block';
}

function closeBasket() {
    document.getElementById('basket-popup').style.display = 'none';
}

// Add to basket
document.querySelectorAll('.menu-item').forEach(item => {
    item.querySelector('.add-to-basket').addEventListener('click', function() {
        const name = item.querySelector('h3').textContent;
        const price = parseInt(item.querySelector('.price').textContent.replace('N$', ''));
        const qty = parseInt(item.querySelector('.qty-value').textContent);

        if (qty === 0) {
            alert('Please select a quantity first!');
            return;
        }

        const existing = basket.find(i => i.name === name);
        if (existing) {
            existing.qty += qty;
        } else {
            basket.push({ name, price, qty });
        }

        item.querySelector('.qty-value').textContent = '0';
        updateBasketCount();
        openBasket();
    });
});

// Basket icon
document.getElementById('basket-icon').addEventListener('click', openBasket);

// Close basket
document.getElementById('close-basket').addEventListener('click', closeBasket);

// Clear basket
document.getElementById('clear-basket').addEventListener('click', function() {
    basket = [];
    updateBasketCount();
    openBasket();
});

// Submit order → scroll to calendar
document.getElementById('submit-order').addEventListener('click', function() {
    if (basket.length === 0) {
        alert('Your basket is empty!');
        return;
    }
    closeBasket();
    document.getElementById('how-it-works').scrollIntoView({ behavior: 'smooth' });
});

// WhatsApp order
document.getElementById('whatsapp-order').addEventListener('click', function() {
    if (basket.length === 0) {
        alert('Your basket is empty! Please add some pies first.');
        return;
    }

    const date = document.getElementById('datepicker').value;
    if (!date) {
        alert('Please select a collection date first!');
        return;
    }

    const totalQty = basket.reduce((sum, i) => sum + i.qty, 0);
    const totalPrice = basket.reduce((sum, i) => sum + (i.price * i.qty), 0);
    const delivery = totalQty >= 10 ? 'Delivery' : 'Self Collection';

    let message = `Hi! I'd like to place an order from The Crust:\n\n`;
    basket.forEach(item => {
        message += `• ${item.qty}x ${item.name} - N$${item.price * item.qty}\n`;
    });
    message += `\nTotal: N$${totalPrice}`;
    message += `\nCollection Date: ${date}`;
    message += `\nDelivery Method: ${delivery}`;

    const url = `https://wa.me/264811407100?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
});