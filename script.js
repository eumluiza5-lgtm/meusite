let cart = [];
let cartCount = 0;

// Adicionar ao carrinho
function addToCart(productName, price) {
    const existingItem = cart.find(item => item.name === productName);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            name: productName,
            price: price,
            quantity: 1
        });
    }

    updateCartCount();
    updateCartDisplay();
    showNotification(`${productName} adicionado ao carrinho!`);
}

// Atualizar contador do carrinho
function updateCartCount() {
    cartCount = cart.reduce((total, item) => total + item.quantity, 0);
    document.querySelector('.cart-count').textContent = cartCount;
}

// Alternar visibilidade do carrinho
function toggleCart() {
    const modal = document.getElementById('cartModal');
    if (modal.style.display === 'block') {
        modal.style.display = 'none';
    } else {
        modal.style.display = 'block';
        updateCartDisplay();
    }
}

// Atualizar display do carrinho
function updateCartDisplay() {
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');

    if (cart.length === 0) {
        cartItems.innerHTML = '<div class="empty-cart">Seu carrinho está vazio 😢</div>';
        cartTotal.textContent = '0.00';
        return;
    }

    let html = '';
    let total = 0;

    cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;

        html += `
            <div class="cart-item">
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">R$ ${item.price.toFixed(2)}</div>
                </div>
                <div class="cart-item-quantity">
                    <button class="quantity-btn" onclick="updateQuantity(${index}, -1)">-</button>
                    <span>${item.quantity}</span>
                    <button class="quantity-btn" onclick="updateQuantity(${index}, 1)">+</button>
                    <button class="remove-item" onclick="removeItem(${index})">Remover</button>
                </div>
            </div>
        `;
    });

    cartItems.innerHTML = html;
    cartTotal.textContent = total.toFixed(2);
}

// Atualizar quantidade
function updateQuantity(index, change) {
    cart[index].quantity += change;

    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }

    updateCartCount();
    updateCartDisplay();
}

// Remover item
function removeItem(index) {
    cart.splice(index, 1);
    updateCartCount();
    updateCartDisplay();
}

// Mostrar detalhes do pagamento
function showPaymentDetails() {
    const paymentMethod = document.querySelector('input[name="payment"]:checked').value;
    const paymentDetails = document.getElementById('paymentDetails');

    if (paymentMethod === 'pix') {
        paymentDetails.innerHTML = `
            <div class="pix-info">
                <h5>📱 Pagamento via Pix</h5>
                <p>Chave Pix:</p>
                <div class="pix-key">081.264.803-00</div>
                <p style="font-size: 0.9rem; color: #666; margin-top: 10px;">
                    ✅ Após o pagamento, envie o comprovante pelo WhatsApp
                </p>
            </div>
        `;
        paymentDetails.style.display = 'block';
    } else if (paymentMethod === 'cash') {
        paymentDetails.innerHTML = `
            <div class="cash-options">
                <h5>💰 Pagamento em Dinheiro</h5>
                <label>
                    <input type="radio" name="cashOption" value="exact" onchange="handleCashOption()">
                    Está com o valor exato
                </label>
                <label>
                    <input type="radio" name="cashOption" value="change" onchange="handleCashOption()">
                    Vai precisar de troco
                </label>
                <div id="changeAmount" style="display: none; margin-top: 10px;">
                    <label>
                        Para quanto você precisa de troco? R$
                        <input type="number" id="changeValue" min="0" step="0.01" style="width: 80px; padding: 5px; border: 1px solid #ddd; border-radius: 5px;">
                    </label>
                </div>
            </div>
        `;
        paymentDetails.style.display = 'block';
    }
}

// Handle cash option
function handleCashOption() {
    const cashOption = document.querySelector('input[name="cashOption"]:checked').value;
    const changeAmount = document.getElementById('changeAmount');

    if (cashOption === 'change') {
        changeAmount.style.display = 'block';
    } else {
        changeAmount.style.display = 'none';
    }
}

// Finalizar pedido
function finalizeOrder() {
    const paymentMethod = document.querySelector('input[name="payment"]:checked');

    if (!paymentMethod) {
        alert('Por favor, selecione uma forma de pagamento!');
        return;
    }

    if (cart.length === 0) {
        alert('Seu carrinho está vazio!');
        return;
    }

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    let orderDetails = `🛍️ *Girls Power - Delícias Especiais*\n\n📋 *PEDIDO:*\n`;

    cart.forEach(item => {
        orderDetails += `• ${item.name} - ${item.quantity}x R$ ${item.price.toFixed(2)}\n`;
    });

    orderDetails += `\n💰 *Total: R$ ${total.toFixed(2)}*\n\n💳 *Pagamento:* ${paymentMethod.value === 'pix' ? 'Pix' : 'Dinheiro'}`;

    if (paymentMethod.value === 'pix') {
        orderDetails += `\n\n📱 *Chave Pix:* 081.264.803-00`;
    } else {
        const cashOption = document.querySelector('input[name="cashOption"]:checked');
        if (cashOption && cashOption.value === 'change') {
            const changeValue = document.getElementById('changeValue').value;
            if (changeValue) {
                orderDetails += `\n💵 *Troco para:* R$ ${parseFloat(changeValue).toFixed(2)}`;
            }
        } else {
            orderDetails += `\n💵 *Valor exato*`;
        }
    }

    orderDetails += `\n\nObrigada pela preferência! 💕`;

    // Envia para WhatsApp
    const whatsappNumber = '86998317652'; // Substitua pelo seu número
    const whatsappLink = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(orderDetails)}`;

    window.open(whatsappLink, '_blank');

    // Limpa o carrinho após enviar
    cart = [];
    updateCartCount();
    toggleCart();
    showNotification('Pedido enviado com sucesso! 🎉');
}

// Função para mostrar notificações
function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;

    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #667eea, #764ba2);
        color: white;
        padding: 1rem 2rem;
        border-radius: 10px;
        box-shadow: 0 5px 20px rgba(0,0,0,0.2);
        z-index: 1000;
        font-weight: bold;
        animation: slideIn 0.3s ease;
    `;

    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
    `;
    document.head.appendChild(style);

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// Fechar modal ao clicar fora
window.onclick = function (event) {
    const modal = document.getElementById('cartModal');
    if (event.target === modal) {
        toggleCart();
    }
}