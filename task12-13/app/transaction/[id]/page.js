export default async function TransactionDetail({ params }) {
  const res = await fetch(`http://localhost:3000/api/transactions/${params.id}`, { cache: 'no-store' });
  
  if (!res.ok) return <div className="container">Транзакция не найдена</div>;
  
  const t = await res.json();

  return (
    <div className="container" style={{ maxWidth: '500px' }}>
      <h1>Детали транзакции #{t.id}</h1>
      <div style={{ marginBottom: '20px', lineHeight: '1.8' }}>
        <p><b>Дата:</b> {t.date}</p>
        <p><b>Сумма:</b> <span className={t.category_type === 'income' ? 'income-text' : 'expense-text'}>{t.amount} ₽</span></p>
        <p><b>Категория:</b> {t.category_name}</p>
        <p><b>Тип:</b> {t.category_type === 'income' ? 'Доход' : 'Расход'}</p>
        <p><b>Комментарий:</b> {t.comment || '—'}</p>
      </div>
      <Link href="/" className="btn" style={{ background: '#eee' }}>← Назад к списку</Link>
    </div>
  );
}