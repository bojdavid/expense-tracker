import React, { useState } from 'react';
import { useGroupStore } from '../../../store/useGroupStore';
import { useAuthStore } from '../../../store/useAuthStore';
import Button from '../../../lib/components/common/Button';
import Input from '../../../lib/components/ui/Input';
import { ArrowLeft, Plus, Receipt, Tags, Trash2, Clipboard, Package, Edit2 } from 'lucide-react';

const GroupDetail: React.FC = () => {
    const {
        selectedGroup,
        selectGroup,
        transactions,
        categories,
        addTransaction,
        deleteTransaction,
        updateTransaction,
        addCategory,
        deleteCategory,
    } = useGroupStore();
    const { user } = useAuthStore();

    const [activeTab, setActiveTab] = useState<'transactions' | 'categories'>('transactions');
    const [showAddTxModal, setShowAddTxModal] = useState(false);
    const [showAddCatModal, setShowAddCatModal] = useState(false);
    const [editingTx, setEditingTx] = useState<string | null>(null);

    // Form states
    const [txAmount, setTxAmount] = useState('');
    const [txType, setTxType] = useState<'income' | 'expense'>('expense');
    const [txCategory, setTxCategory] = useState('');
    const [txNote, setTxNote] = useState('');
    const [txDate, setTxDate] = useState(new Date().toISOString().split('T')[0]);

    const [catName, setCatName] = useState('');
    const [catType, setCatType] = useState<'income' | 'expense'>('expense');

    if (!selectedGroup) return null;

    const userInGroup = selectedGroup.members.find(m => m.userId === user?.id);
    const isAdmin = userInGroup?.role === 'admin';

    const handleTxSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const txData = {
            amount: parseFloat(txAmount),
            type: txType,
            categoryId: txCategory,
            note: txNote,
            date: txDate,
        };

        if (editingTx) {
            await updateTransaction(editingTx, txData);
        } else {
            await addTransaction(txData);
        }

        setShowAddTxModal(false);
        setEditingTx(null);
        setTxAmount('');
        setTxNote('');
    };

    const openEditTx = (tx: any) => {
        setEditingTx(tx.id);
        setTxAmount(tx.amount.toString());
        setTxType(tx.type);
        setTxCategory(tx.categoryId);
        setTxNote(tx.note || '');
        setTxDate(tx.date);
        setShowAddTxModal(true);
    };

    const handleAddCat = async (e: React.FormEvent) => {
        e.preventDefault();
        await addCategory({
            name: catName,
            type: catType,
        });
        setShowAddCatModal(false);
        setCatName('');
    };

    const copyJoinCode = () => {
        navigator.clipboard.writeText(selectedGroup.joinCode);
        alert('Join code copied to clipboard!');
    };

    return (
        <div className="space-y-p4 animate-in fade-in slide-in-from-right-4 duration-500 pb-20">
            {/* Header */}
            <div className="flex flex-col gap-p3">
                <button
                    onClick={() => selectGroup(null)}
                    className="flex items-center gap-2 text-subtext hover:text-white transition-colors w-fit"
                >
                    <ArrowLeft size={18} />
                    <span>Back to Groups</span>
                </button>

                <div className="flex flex-col md:flex-row md:items-end justify-between gap-p3">
                    <div>
                        <div className="flex items-center gap-p3 mb-p5">
                            <h1 className="text-h2 font-bold text-text-main">{selectedGroup.name}</h1>
                            <span className="px-p5 py-1 rounded bg-primary/10 text-primary text-b3 font-medium">#{selectedGroup.joinCode}</span>
                        </div>
                        <p className="text-b2 text-subtext">{selectedGroup.description || 'Global dashboard for shared expenses'}</p>
                    </div>
                    <div className="flex gap-p3">
                        <Button
                            text="Copy Join Code"
                            variant="secondary"
                            onClick={copyJoinCode}
                            icon={<Clipboard size={18} />}
                        />
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-white/5 gap-p4">
                <button
                    onClick={() => setActiveTab('transactions')}
                    className={`pb-p3 text-b2 font-medium transition-colors relative ${activeTab === 'transactions' ? 'text-primary' : 'text-subtext hover:text-text-main'}`}
                >
                    Transactions
                    {activeTab === 'transactions' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />}
                </button>
                <button
                    onClick={() => setActiveTab('categories')}
                    className={`pb-p3 text-b2 font-medium transition-colors relative ${activeTab === 'categories' ? 'text-primary' : 'text-subtext hover:text-text-main'}`}
                >
                    Categories
                    {activeTab === 'categories' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />}
                </button>
            </div>

            {activeTab === 'transactions' ? (
                <div className="space-y-p4">
                    <div className="flex justify-between items-center">
                        <h3 className="text-h4 font-bold text-text-main flex items-center gap-2">
                            <Receipt size={20} className="text-primary" />
                            Group Transactions
                        </h3>
                        <Button text="Add Transaction" onClick={() => {
                            setEditingTx(null);
                            setTxAmount('');
                            setTxNote('');
                            setShowAddTxModal(true);
                        }} icon={<Plus size={18} />} />
                    </div>

                    {transactions.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-16 bg-white/5 border border-dashed border-white/10 rounded-2xl">
                            <Package size={48} className="text-white/10 mb-p4" />
                            <p className="text-subtext">No transactions found for this group.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-p3">
                            {transactions.map(tx => (
                                <div key={tx.id} className="bg-white/5 border border-white/10 p-p4 rounded-xl flex items-center justify-between group hover:bg-white/10 transition-colors">
                                    <div className="flex items-center gap-p4">
                                        <div className={`p-p5 rounded-lg ${tx.type === 'income' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                                            <Receipt size={20} />
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <p className="text-b1 font-bold text-text-main">{tx.note || 'No note'}</p>
                                                <span className="text-b3 font-medium px-2 py-0.5 rounded bg-white/5 text-subtext">
                                                    {categories.find(c => c.id === tx.categoryId)?.name || 'Uncategorized'}
                                                </span>
                                            </div>
                                            <p className="text-b3 text-subtext">{tx.date} • Created by {selectedGroup.members.find(m => m.userId === tx.createdBy)?.userName || 'System'}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-p4">
                                        <p className={`text-b1 font-bold ${tx.type === 'income' ? 'text-green-500' : 'text-text-main'}`}>
                                            {tx.type === 'income' ? '+' : '-'}${tx.amount.toLocaleString()}
                                        </p>
                                        <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button
                                                onClick={() => openEditTx(tx)}
                                                className="p-2 text-subtext hover:text-primary"
                                            >
                                                <Edit2 size={18} />
                                            </button>
                                            {isAdmin && (
                                                <button
                                                    onClick={() => deleteTransaction(tx.id)}
                                                    className="p-2 text-subtext hover:text-error"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            ) : (
                <div className="space-y-p4">
                    <div className="flex justify-between items-center">
                        <h3 className="text-h4 font-bold text-text-main flex items-center gap-2">
                            <Tags size={20} className="text-primary" />
                            Group Categories
                        </h3>
                        {isAdmin && (
                            <Button text="New Category" variant="secondary" onClick={() => setShowAddCatModal(true)} icon={<Plus size={18} />} />
                        )}
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-p4">
                        {categories.map(cat => (
                            <div key={cat.id} className="bg-white/5 border border-white/10 p-p4 rounded-xl relative group">
                                <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-p5 ${cat.type === 'income' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                                    <Tags size={20} />
                                </div>
                                <p className="text-b1 font-bold text-text-main">{cat.name}</p>
                                <p className="text-b3 text-subtext capitalize">{cat.type}</p>

                                {isAdmin && !cat.isDefault && (
                                    <button
                                        onClick={() => deleteCategory(cat.id)}
                                        className="absolute top-p4 right-p4 p-1.5 text-subtext hover:text-error opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Transaction Modal */}
            {showAddTxModal && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-p3 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-secondary w-full max-w-md rounded-2xl shadow-2xl border border-white/10 p-p4 space-y-p4 animate-in zoom-in-95 duration-200">
                        <h3 className="text-h4 font-bold text-text-main">
                            {editingTx ? 'Edit Transaction' : 'Add Group Transaction'}
                        </h3>
                        <form onSubmit={handleTxSubmit} className="space-y-p4">
                            <div className="grid grid-cols-2 gap-p3 bg-white/5 p-1 rounded-xl">
                                <button
                                    type="button"
                                    onClick={() => setTxType('expense')}
                                    className={`py-2 rounded-lg text-b2 font-medium transition-all ${txType === 'expense' ? 'bg-primary text-secondary shadow-lg' : 'text-subtext hover:text-white'}`}
                                >
                                    Expense
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setTxType('income')}
                                    className={`py-2 rounded-lg text-b2 font-medium transition-all ${txType === 'income' ? 'bg-primary text-secondary shadow-lg' : 'text-subtext hover:text-white'}`}
                                >
                                    Income
                                </button>
                            </div>
                            <Input label="Amount" type="number" placeholder="0.00" value={txAmount} onChange={e => setTxAmount(e.target.value)} required />
                            <div className="flex flex-col gap-1">
                                <label className="text-b2 text-subtext font-medium">Category</label>
                                <select
                                    className="bg-tetiary2/5 text-text-main border border-border/30 rounded-lg p-p5 focus:outline-none focus:border-primary appearance-none"
                                    value={txCategory}
                                    onChange={e => setTxCategory(e.target.value)}
                                    required
                                >
                                    <option value="" disabled className="bg-secondary">Select Category</option>
                                    {categories.filter(c => c.type === txType).map(c => (
                                        <option key={c.id} value={c.id} className="bg-secondary">{c.name}</option>
                                    ))}
                                </select>
                            </div>
                            <Input label="Date" type="date" value={txDate} onChange={e => setTxDate(e.target.value)} required />
                            <Input label="Note" placeholder="Dinner, Flight tickets, etc." value={txNote} onChange={e => setTxNote(e.target.value)} />

                            <div className="flex gap-p3 pt-p2">
                                <Button text="Cancel" variant="secondary" onClick={() => {
                                    setShowAddTxModal(false);
                                    setEditingTx(null);
                                }} type="button" className="flex-1" />
                                <Button text={editingTx ? 'Update' : 'Add Transaction'} type="submit" className="flex-1" />
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Add Category Modal */}
            {showAddCatModal && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-p3 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-secondary w-full max-w-md rounded-2xl shadow-2xl border border-white/10 p-p4 space-y-p4 animate-in zoom-in-95 duration-200">
                        <h3 className="text-h4 font-bold text-text-main">New Group Category</h3>
                        <form onSubmit={handleAddCat} className="space-y-p4">
                            <div className="grid grid-cols-2 gap-p3 bg-white/5 p-1 rounded-xl">
                                <button
                                    type="button"
                                    onClick={() => setCatType('expense')}
                                    className={`py-2 rounded-lg text-b2 font-medium transition-all ${catType === 'expense' ? 'bg-primary text-secondary shadow-lg' : 'text-subtext hover:text-white'}`}
                                >
                                    Expense
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setCatType('income')}
                                    className={`py-2 rounded-lg text-b2 font-medium transition-all ${catType === 'income' ? 'bg-primary text-secondary shadow-lg' : 'text-subtext hover:text-white'}`}
                                >
                                    Income
                                </button>
                            </div>
                            <Input label="Category Name" placeholder="e.g. Travel, Entertainment" value={catName} onChange={e => setCatName(e.target.value)} required />
                            <div className="flex gap-p3 pt-p2">
                                <Button text="Cancel" variant="secondary" onClick={() => setShowAddCatModal(false)} type="button" className="flex-1" />
                                <Button text="Create Category" type="submit" className="flex-1" />
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default GroupDetail;
