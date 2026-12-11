const API_URL = 'http://localhost:3001';

// Элементы страницы
const form = document.getElementById('transaction-form');
const categorySelect = document.getElementById('category');
const transactionsList = document.getElementById('transactions-list');
const summaryDiv = document.getElementById('summary');
const filterType = document.getElementById('filter-type');
const filterFrom = document.getElementById('filter-from');
const filterTo = document.getElementById('filter-to');


async function loadCategories() {
    try {
        const res = await fetch(`${API_URL}/categories`);
        const categories = await res.json();
        
        categorySelect.innerHTML = '<option value="">Выберите категорию</option>';
        categories.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat.id;
            option.textContent = `${cat.name} (${cat.type === 'income' ? 'Доход' : 'Расход'})`;
            categorySelect.appendChild(option);
        });
    } catch (error) {
        console.error("Ошибка загрузки категорий:", error);
    }
}


async function loadTransactions() {
    try {
      
        const params = new URLSearchParams();
        if (filterType.value) params.append('type', filterType.value);
        if (filterFrom.value) params.append('from', filterFrom.value);
        if (filterTo.value) params.append('to', filterTo.value);

        const res = await fetch(`${API_URL}/transactions?${params.toString()}`);
        const transactions = await res.json();

        transactionsList.innerHTML = '';
        let income = 0;
        let expense = 0;

        if (transactions.length === 0) {
            transactionsList.innerHTML = '<p>Транзакций нет</p>';
        }

        transactions.forEach(t => {
            // Считаем баланс
            if (t.category_type === 'income') income += t.amount;
            else expense += t.amount;

            // Создаем карточку
            const div = document.createElement('div');
            div.className = `transaction ${t.category_type}`;
            div.innerHTML = `
                <span>${t.date} | <b>${t.category_name}</b> | ${t.amount} ₽ | ${t.comment || ''}</span>
                <button onclick="deleteTransaction(${t.id})">Удалить</button>
            `;
            transactionsList.appendChild(div);
        });

        // Выводим сводку
        summaryDiv.innerHTML = `
            <p>Доходы: <span style="color: green">${income} ₽</span></p>
            <p>Расходы: <span style="color: red">${expense} ₽</span></p>
            <p><b>Баланс: ${income - expense} ₽</b></p>
        `;

    } catch (error) {
        console.error("Ошибка загрузки транзакций:", error);
    }
}


form.addEventListener('submit', async (e) => {
    e.preventDefault(); 

    const data = {
        amount: parseFloat(document.getElementById('amount').value),
        category_id: parseInt(categorySelect.value),
        date: document.getElementById('date').value,
        comment: document.getElementById('comment').value
    };

    try {
        const res = await fetch(`${API_URL}/transactions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        if (!res.ok) {
            const err = await res.json();
            alert("Ошибка сервера: " + err.error); 
            return;
        }

        form.reset(); 
        loadTransactions(); 
    } catch (error) {
        alert("Не удалось связаться с сервером");
    }
});


window.deleteTransaction = async (id) => {
    if (!confirm('Удалить эту операцию?')) return;
    try {
        await fetch(`${API_URL}/transactions/${id}`, { method: 'DELETE' });
        loadTransactions(); 
    } catch (error) {
        alert("Ошибка удаления");
    }
};


filterType.addEventListener('change', loadTransactions);
filterFrom.addEventListener('change', loadTransactions);
filterTo.addEventListener('change', loadTransactions);


loadCategories();
loadTransactions();