import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useParams } from "react-router-dom";

// Minimalist interactive prototype single-file
// Tailwind CSS assumed available in environment. This is a single-file React app that demonstrates
// interactive flows for:
// - Create Tender (operator)
// - Apply to Block (expeditor)
// - Tender Results (operator/logist)

export default function App() {
    return (
        <Router>
            <div className="min-h-screen bg-gray-50 text-gray-900">
                <header className="bg-white shadow-sm">
                    <div className="max-w-4xl mx-auto p-4 flex items-center justify-between">
                        <h1 className="text-lg font-semibold">Tender Platform — Prototype</h1>
                        <nav className="space-x-3">
                            <Link className="text-sm text-sky-600" to="/tender/create">Создать тендер</Link>
                            <Link className="text-sm text-sky-600" to="/tender/apply/1">Подать заявку (экспедитор)</Link>
                            <Link className="text-sm text-sky-600" to="/tender/results/1">Итоги тендера</Link>
                        </nav>
                    </div>
                </header>

                <main className="max-w-4xl mx-auto p-4">
                    <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/tender/create" element={<CreateTender />} />
                        <Route path="/tender/apply/:blockId" element={<ApplyBlock />} />
                        <Route path="/tender/results/:tenderId" element={<TenderResults />} />
                        <Route path="*" element={<NotFound />} />
                    </Routes>
                </main>
            </div>
        </Router>
    );
}

function Home() {
    return (
        <div className="p-8 bg-white rounded-lg shadow-sm">
            <h2 className="text-xl font-semibold mb-2">Добро пожаловать</h2>
            <p className="text-sm text-gray-600">Выберите действие в навигации сверху или перейдите к созданию тендера.</p>
        </div>
    );
}

function NotFound(){
    return <div className="p-8 bg-white rounded-lg shadow-sm">Страница не найдена</div>
}

function CreateTender(){
    const [name, setName] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [minBid, setMinBid] = useState('');
    const [allowCustomLines, setAllowCustomLines] = useState(false);
    const [previewRows, setPreviewRows] = useState([]);
    const [blocks, setBlocks] = useState([{ id: 1, name: 'Блок 1', port: '', transport: 'Море', lines: [], containers: 10, notify: true }]);
    const navigate = useNavigate();

    function importExcel(ev){
        // prototype: parse a simple CSV pasted via file selection
        const file = ev.target.files?.[0];
        if(!file) return;
        const reader = new FileReader();
        reader.onload = (e) => {
            const text = String(e.target.result);
            // simple CSV split (header optional): номер,портотгрузки,портприбытия,объём,вес
            const rows = text.split('\n').map(r=>r.trim()).filter(Boolean).slice(0,50);
            const parsed = rows.map((r, idx)=>{
                const cols = r.split(/[,;\t]/).map(c=>c.trim());
                return { id: idx+1, reqNo: cols[0]||`R${idx+1}`, portFrom: cols[1]||'PORTA', portTo: cols[2]||'PORTB', volume: cols[3]||'10', weight: cols[4]||'100' }
            });
            setPreviewRows(parsed);
        };
        reader.readAsText(file);
    }

    function addBlock(){
        const id = blocks.length + 1;
        setBlocks([...blocks, { id, name: `Блок ${id}`, port: '', transport: 'Море', lines: [], containers: 5, notify: true }]);
    }

    function updateBlock(id, patch){
        setBlocks(blocks.map(b=> b.id===id ? {...b, ...patch} : b));
    }

    function removeBlock(id){
        setBlocks(blocks.filter(b=>b.id!==id));
    }

    return (
        <div className="space-y-6">
            <section className="bg-white p-4 rounded shadow-sm">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-medium">Создание нового тендера</h2>
                    <div className="space-x-2">
                        <button className="px-3 py-1 bg-gray-100 rounded">Сохранить черновик</button>
                        <button className="px-3 py-1 bg-sky-600 text-white rounded" onClick={()=>{ alert('Тендер запущен (прототип)'); navigate('/tender/results/1'); }}>Запустить тендер</button>
                    </div>
                </div>
            </section>

            <section className="bg-white p-4 rounded shadow-sm">
                <h3 className="font-semibold mb-2">Общие параметры тендера</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                        <label className="block text-sm text-gray-600">Название тендера</label>
                        <input value={name} onChange={e=>setName(e.target.value)} placeholder="Авто или вручную" className="mt-1 w-full p-2 border rounded" />
                    </div>
                    <div>
                        <label className="block text-sm text-gray-600">Период проведения</label>
                        <div className="flex space-x-2 mt-1">
                            <input type="date" value={startDate} onChange={e=>setStartDate(e.target.value)} className="p-2 border rounded" />
                            <input type="date" value={endDate} onChange={e=>setEndDate(e.target.value)} className="p-2 border rounded" />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm text-gray-600">Минимальная ставка</label>
                        <input value={minBid} onChange={e=>setMinBid(e.target.value)} placeholder="0.00" className="mt-1 w-full p-2 border rounded" />
                    </div>
                    <div>
                        <label className="block text-sm text-gray-600">Разрешить предлагать свои линии</label>
                        <div className="mt-1">
                            <label className="inline-flex items-center">
                                <input type="checkbox" checked={allowCustomLines} onChange={e=>setAllowCustomLines(e.target.checked)} className="form-checkbox" />
                                <span className="ml-2 text-sm">включено</span>
                            </label>
                        </div>
                    </div>
                </div>
            </section>

            <section className="bg-white p-4 rounded shadow-sm">
                <h3 className="font-semibold mb-2">Загрузка списка заявок</h3>
                <div className="flex items-center space-x-3">
                    <label className="inline-block p-2 bg-gray-100 rounded cursor-pointer">
                        <input type="file" accept=".csv,.txt" onChange={importExcel} className="hidden" />
                        Импорт из шаблона Excel (CSV)
                    </label>
                    <div className="text-sm text-gray-500">(Прототип: загрузите CSV с колонки: номер,портотгрузки,портприбытия,объём,вес)</div>
                </div>

                <div className="mt-3 overflow-x-auto">
                    <table className="w-full text-sm border-collapse">
                        <thead>
                        <tr className="text-left text-gray-600">
                            <th className="p-2 border-b">№</th>
                            <th className="p-2 border-b">Порт отгрузки</th>
                            <th className="p-2 border-b">Порт доставки</th>
                            <th className="p-2 border-b">Объём</th>
                            <th className="p-2 border-b">Вес</th>
                        </tr>
                        </thead>
                        <tbody>
                        {previewRows.length===0 && (
                            <tr><td colSpan={5} className="p-4 text-gray-500">Пока нет импортированных заявок</td></tr>
                        )}
                        {previewRows.map(r=> (
                            <tr key={r.id} className="odd:bg-white even:bg-gray-50">
                                <td className="p-2 border-b">{r.reqNo}</td>
                                <td className="p-2 border-b">{r.portFrom}</td>
                                <td className="p-2 border-b">{r.portTo}</td>
                                <td className="p-2 border-b">{r.volume}</td>
                                <td className="p-2 border-b">{r.weight}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </section>

            <section className="bg-white p-4 rounded shadow-sm">
                <div className="flex items-center justify-between">
                    <h3 className="font-semibold">Разделение на блоки</h3>
                    <div className="text-sm text-gray-500">Автоматическое распределение по маршрутам / видам сервиса / весу</div>
                </div>

                <div className="mt-3 space-y-3">
                    {blocks.map(b=> (
                        <div key={b.id} className="p-3 border rounded bg-gray-50">
                            <div className="flex items-start justify-between">
                                <div>
                                    <input value={b.name} onChange={e=>updateBlock(b.id,{name:e.target.value})} className="font-semibold p-1 rounded" />
                                    <div className="text-sm text-gray-600">Порт выгрузки: <input value={b.port} onChange={e=>updateBlock(b.id,{port:e.target.value})} className="ml-2 p-1 border rounded" /></div>
                                </div>
                                <div className="space-x-2">
                                    <button className="px-2 py-1 bg-white border rounded" onClick={()=>removeBlock(b.id)}>Удалить</button>
                                </div>
                            </div>

                            <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-2">
                                <div>
                                    <label className="block text-sm text-gray-600">Вид транспорта</label>
                                    <select value={b.transport} onChange={e=>updateBlock(b.id,{transport:e.target.value})} className="mt-1 p-2 border rounded w-full">
                                        <option>Море</option>
                                        <option>ЖД</option>
                                        <option>Авто</option>
                                        <option>Авиа</option>
                                        <option>Море+ЖД</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm text-gray-600">Кол-во контейнеров</label>
                                    <input type="number" value={b.containers} onChange={e=>updateBlock(b.id,{containers: Number(e.target.value)})} className="mt-1 p-2 border rounded w-full" />
                                </div>
                                <div>
                                    <label className="block text-sm text-gray-600">Уведомления</label>
                                    <div className="mt-1">
                                        <label className="inline-flex items-center"><input type="checkbox" checked={b.notify} onChange={e=>updateBlock(b.id,{notify:e.target.checked})} /><span className="ml-2">Отправить e-mail участникам</span></label>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-3">
                                <label className="block text-sm text-gray-600">Перечень допустимых линий (поиск)</label>
                                <LineSelector selected={b.lines} onChange={(lines)=>updateBlock(b.id,{lines})} allowCustom={allowCustomLines} />
                            </div>
                        </div>
                    ))}

                    <div>
                        <button className="px-3 py-2 bg-white border rounded" onClick={addBlock}>Добавить блок</button>
                    </div>
                </div>
            </section>

            <section className="bg-white p-4 rounded shadow-sm flex justify-end space-x-2">
                <button className="px-4 py-2 border rounded" onClick={()=>alert('Отмена (прототип)')}>Отмена</button>
                <button className="px-4 py-2 bg-gray-100 rounded" onClick={()=>alert('Сохранено (прототип)')}>Сохранить</button>
                <button className="px-4 py-2 bg-sky-600 text-white rounded" onClick={()=>{ alert('Тендер запущен (прототип)'); navigate('/tender/results/1'); }}>Запустить тендер</button>
            </section>
        </div>
    );
}

function LineSelector({ selected, onChange, allowCustom }){
    const allLines = ['XHL','FESCO','Reel','ECCL','M-line','OVP','Torgmol','Huaxin'];
    const [query, setQuery] = useState('');
    const [custom, setCustom] = useState('');
    const filtered = allLines.filter(l=>l.toLowerCase().includes(query.toLowerCase()));

    function toggle(line){
        if(selected.includes(line)) onChange(selected.filter(s=>s!==line));
        else onChange([...selected,line]);
    }

    function addCustom(){ if(!custom) return; onChange([...selected, custom]); setCustom(''); }

    return (
        <div>
            <input className="w-full p-2 border rounded" placeholder="Поиск линий" value={query} onChange={e=>setQuery(e.target.value)} />
            <div className="mt-2 grid grid-cols-2 gap-2">
                {filtered.map(l=> (
                    <label key={l} className={`p-2 border rounded cursor-pointer ${selected.includes(l)?'bg-sky-50 border-sky-300':''}`}>
                        <input type="checkbox" checked={selected.includes(l)} onChange={()=>toggle(l)} className="mr-2" />{l}
                    </label>
                ))}
            </div>
            {allowCustom && (
                <div className="mt-2 flex gap-2">
                    <input value={custom} onChange={e=>setCustom(e.target.value)} className="p-2 border rounded w-full" placeholder="Добавить линию" />
                    <button onClick={addCustom} className="px-3 py-2 bg-white border rounded">Добавить</button>
                </div>
            )}
        </div>
    );
}

function ApplyBlock(){
    const { blockId } = useParams();
    const navigate = useNavigate();
    // Mock data for block and requests
    const block = { id: blockId, tenderName: 'Тендер — Ноябрь', blockName: `Блок ${blockId}`, endDate: '2025-11-20', portFrom: 'PORTA', portTo: 'PORTB', containers: 10, lines: ['XHL','FESCO'], minBid: '1000' };
    const requests = Array.from({length:5}).map((_,i)=>({no: i+1, volume: 10+i, weight: 100+i*10, warehouse: `СКЛ${i+1}`, date: '2025-12-01'}));

    const [bid, setBid] = useState('');
    const [line, setLine] = useState(block.lines[0]);
    const [routeModalOpen, setRouteModalOpen] = useState(false);
    const [route, setRoute] = useState({ etd: '', eta: '', vessel: '', vesselType: 'feeder', comment: '' });

    function submitBid(){
        if(!bid) { alert('Введите ставку'); return; }
        alert('Ставка отправлена (прототип).');
        navigate('/tender/results/1');
    }

    return (
        <div className="space-y-4">
            <div className="bg-white p-3 rounded shadow-sm flex items-center justify-between">
                <div>
                    <div className="text-sm text-gray-600">{block.tenderName} — {block.blockName}</div>
                    <div className="text-xs text-gray-500">Дата окончания: {block.endDate}</div>
                </div>
                <Link to="/tender/create" className="text-sm text-sky-600">Назад к списку тендеров</Link>
            </div>

            <div className="bg-white p-4 rounded shadow-sm">
                <h3 className="font-semibold">Информация о блоке</h3>
                <div className="mt-2 grid grid-cols-2 gap-2">
                    <div>Порт отгрузки / прибытия: {block.portFrom} → {block.portTo}</div>
                    <div>Требуемое кол-во контейнеров: {block.containers}</div>
                    <div>Доступные линии: {block.lines.join(', ')}</div>
                    <div>Минимальная ставка: {block.minBid}</div>
                </div>
            </div>

            <div className="bg-white p-4 rounded shadow-sm">
                <h3 className="font-semibold">Заявки внутри блока</h3>
                <div className="mt-2 overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="text-left text-gray-600">
                        <tr><th className="p-2">№</th><th className="p-2">Объём</th><th className="p-2">Вес</th><th className="p-2">Склад</th><th className="p-2">Дата выгрузки</th></tr>
                        </thead>
                        <tbody>
                        {requests.map(r=> (
                            <tr key={r.no} className="odd:bg-white even:bg-gray-50"><td className="p-2">{r.no}</td><td className="p-2">{r.volume}</td><td className="p-2">{r.weight}</td><td className="p-2">{r.warehouse}</td><td className="p-2">{r.date}</td></tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="bg-white p-4 rounded shadow-sm">
                <h3 className="font-semibold">Форма для подачи предложения</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
                    <div>
                        <label className="block text-sm text-gray-600">Ваша ставка (валюта)</label>
                        <input className="mt-1 p-2 border rounded w-full" value={bid} onChange={e=>setBid(e.target.value)} placeholder="Введите сумму" />
                    </div>
                    <div>
                        <label className="block text-sm text-gray-600">Выбор линии</label>
                        <select className="mt-1 p-2 border rounded w-full" value={line} onChange={e=>setLine(e.target.value)}>
                            {block.lines.map(l=> <option key={l}>{l}</option>)}
                            <option>Другая</option>
                        </select>
                    </div>
                </div>
                <div className="mt-3">
                    <button className="px-3 py-2 bg-white border rounded mr-2" onClick={()=>setRouteModalOpen(true)}>Заполнить маршрут</button>
                </div>

                <div className="mt-4 flex justify-end items-center space-x-2">
                    <div className="text-sm text-gray-600">Ваша ставка будет окончательной, корректировка невозможна, кроме цены</div>
                    <button className="px-4 py-2 bg-sky-600 text-white rounded" onClick={submitBid}>Подать ставку</button>
                </div>
            </div>

            {routeModalOpen && (
                <Modal onClose={()=>setRouteModalOpen(false)}>
                    <h3 className="font-semibold mb-2">Заполнение маршрута</h3>
                    <div className="space-y-2">
                        <div><label className="text-sm text-gray-600">POL / POD (авто)</label><div className="p-2 bg-gray-100 rounded">{block.portFrom} / {block.portTo}</div></div>
                        <div><label className="text-sm text-gray-600">Дата ETD</label><input type="date" className="p-2 border rounded mt-1 w-full" value={route.etd} onChange={e=>setRoute({...route,etd:e.target.value})} /></div>
                        <div><label className="text-sm text-gray-600">Дата ETA</label><input type="date" className="p-2 border rounded mt-1 w-full" value={route.eta} onChange={e=>setRoute({...route,eta:e.target.value})} /></div>
                        <div><label className="text-sm text-gray-600">Название судна</label><input className="p-2 border rounded mt-1 w-full" value={route.vessel} onChange={e=>setRoute({...route,vessel:e.target.value})} /></div>
                        <div><label className="text-sm text-gray-600">Тип судна</label>
                            <div className="mt-1 space-x-2"><label><input type="radio" name="vt" checked={route.vesselType==='feeder'} onChange={()=>setRoute({...route,vesselType:'feeder'})} /> Feeder</label><label className="ml-3"><input type="radio" name="vt" checked={route.vesselType==='liner'} onChange={()=>setRoute({...route,vesselType:'liner'})} /> Liner</label></div>
                        </div>
                        <div><label className="text-sm text-gray-600">Комментарий по доставке</label><textarea className="p-2 border rounded mt-1 w-full" value={route.comment} onChange={e=>setRoute({...route,comment:e.target.value})} /></div>
                        <div className="flex justify-end space-x-2 mt-2">
                            <button className="px-3 py-1 border rounded" onClick={()=>setRouteModalOpen(false)}>Отмена</button>
                            <button className="px-3 py-1 bg-sky-600 text-white rounded" onClick={()=>{ setRouteModalOpen(false); alert('Маршрут сохранён (прототип)'); }}>Сохранить маршрут</button>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
}

function Modal({ children, onClose }){
    return (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
            <div className="bg-white rounded p-4 w-full max-w-2xl shadow-lg">
                <button className="float-right text-gray-500" onClick={onClose}>✕</button>
                <div className="clear-both">{children}</div>
            </div>
        </div>
    );
}

function TenderResults(){
    // mock participants
    const participants = [
        { id:1, name:'TK Alfa', price:1200, line:'XHL', eta:'2025-12-10', rating:4.5, wins:10 },
        { id:2, name:'TK Beta', price:1150, line:'FESCO', eta:'2025-12-12', rating:4.0, wins:5 },
        { id:3, name:'TK Gamma', price:1300, line:'Reel', eta:'2025-12-15', rating:3.8, wins:2 },
    ];
    const [selected, setSelected] = useState(null);
    const [autoSelect, setAutoSelect] = useState(true);

    function finalize(){
        alert('Торги завершены (прототип)');
    }

    return (
        <div className="space-y-4">
            <div className="bg-white p-3 rounded shadow-sm flex items-center justify-between">
                <div>
                    <div className="font-semibold">Тендер: Ноябрь — Блок 1</div>
                    <div className="text-xs text-gray-500">Дата закрытия: 2025-11-20</div>
                </div>
                <div className="flex gap-2">
                    <button className="px-3 py-1 bg-white border rounded">Сформировать поручение экспедитору</button>
                    <button className="px-3 py-1 bg-sky-600 text-white rounded" onClick={finalize}>Завершить торги</button>
                </div>
            </div>

            <div className="bg-white p-4 rounded shadow-sm">
                <h3 className="font-semibold">Участники (по цене)</h3>
                <div className="mt-2 overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="text-left text-gray-600"><tr><th className="p-2">ТК</th><th className="p-2">Цена</th><th className="p-2">Линия</th><th className="p-2">ETA</th><th className="p-2">Рейтинг</th><th className="p-2">Победы</th><th className="p-2">% превышения</th><th className="p-2">Действия</th></tr></thead>
                        <tbody>
                        {participants.map(p=> (
                            <tr key={p.id} className="odd:bg-white even:bg-gray-50">
                                <td className="p-2">{p.name}</td>
                                <td className="p-2">{p.price}</td>
                                <td className="p-2">{p.line}</td>
                                <td className="p-2">{p.eta}</td>
                                <td className="p-2">{p.rating}</td>
                                <td className="p-2">{p.wins}</td>
                                <td className="p-2">{Math.round(((p.price-1000)/1000)*100)}%</td>
                                <td className="p-2"><button className="px-2 py-1 bg-white border rounded" onClick={()=>setSelected(p)}>Подробнее</button></td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="bg-white p-4 rounded shadow-sm">
                <h3 className="font-semibold">Аналитика тендера</h3>
                <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-3 border rounded">
                        <div className="text-sm text-gray-600">График ставок по времени (заглушка)</div>
                        <svg className="w-full h-32" viewBox="0 0 200 60" preserveAspectRatio="none"><polyline fill="none" stroke="#0ea5a4" strokeWidth="2" points="0,50 30,40 60,20 90,25 120,15 150,30 180,10 200,20"/></svg>
                    </div>
                    <div className="p-3 border rounded">
                        <div className="text-sm text-gray-600">Топ-3 линий по кол-ву предложений</div>
                        <ol className="mt-2 list-decimal list-inside"><li>XHL — 5</li><li>FESCO — 3</li><li>Reel — 2</li></ol>
                    </div>
                </div>
            </div>

            <div className="bg-white p-4 rounded shadow-sm flex items-center justify-between">
                <label className="inline-flex items-center"><input type="checkbox" checked={autoSelect} onChange={e=>setAutoSelect(e.target.checked)} className="mr-2"/>Автоматический выбор победителя (включён)</label>
                <div className="flex gap-2">
                    <button className="px-3 py-1 border rounded" onClick={()=>alert('Ручной выбор (прототип)')}>Ручной выбор</button>
                    <button className="px-3 py-1 bg-sky-600 text-white rounded" onClick={()=>alert('Письма отправлены (прототип)')}>Отправить письма участникам</button>
                </div>
            </div>

            {selected && (
                <Drawer participant={selected} onClose={()=>setSelected(null)} />
            )}
        </div>
    );
}

function Drawer({ participant, onClose }){
    return (
        <div className="fixed right-0 top-0 h-full w-full md:w-1/3 bg-white shadow-lg z-50">
            <div className="p-4 border-b flex items-start justify-between">
                <div>
                    <div className="font-semibold">{participant.name}</div>
                    <div className="text-sm text-gray-600">{participant.line} — ETA {participant.eta}</div>
                </div>
                <button onClick={onClose} className="text-gray-500">✕</button>
            </div>
            <div className="p-4 space-y-3">
                <div>Маршрут: POL → POD</div>
                <div>Дата погрузки / прибытия: {participant.eta}</div>
                <div>Название судна: —</div>
                <div>Тип сервиса: —</div>
                <div>Сравнение с предыдущими ставками: (заглушка)</div>
            </div>
        </div>
    );
}
