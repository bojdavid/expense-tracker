

import React, { useEffect, useState } from 'react';
import { useGroupStore } from '../../../store/useGroupStore';
import Button from '../../../lib/components/common/Button';
import Input from '../../../lib/components/ui/Input';
import { Users, Plus, UserPlus, ArrowLeft } from 'lucide-react';
import GroupDetail from './GroupDetail';

const Groups: React.FC = () => {
    const { groups, selectedGroup, fetchGroups, createGroup, joinGroup, selectGroup, isLoading, error } = useGroupStore();

    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showJoinModal, setShowJoinModal] = useState(false);
    const [groupName, setGroupName] = useState('');
    const [groupDescription, setGroupDescription] = useState('');
    const [joinCode, setJoinCode] = useState('');

    useEffect(() => {
        fetchGroups();
    }, [fetchGroups]);

    const handleCreateGroup = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await createGroup(groupName, groupDescription);
            setGroupName('');
            setGroupDescription('');
            setShowCreateModal(false);
        } catch (err) {
            // Error handle by store
        }
    };

    const handleJoinGroup = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await joinGroup(joinCode.toUpperCase());
            setJoinCode('');
            setShowJoinModal(false);
        } catch (err) {
            // Error handle by store
            setShowJoinModal(false);
        }
    };

    if (selectedGroup) {
        return <GroupDetail />;
    }

    return (
        <div className="space-y-p4 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-p3">
                <div>
                    <h1 className="text-h2 font-bold text-text-main">Groups</h1>
                    <p className="text-b2 text-subtext">Manage collaborative expenses with friends and family</p>
                </div>
                <div className="flex gap-p3">
                    <Button
                        text="Join Group"
                        variant="secondary"
                        onClick={() => setShowJoinModal(true)}
                        icon={<UserPlus size={18} />}
                    />
                    <Button
                        text="Create Group"
                        onClick={() => setShowCreateModal(true)}
                        icon={<Plus size={18} />}
                    />
                </div>
            </div>

            {error && (
                <div className="bg-error/10 text-error p-p3 rounded-xl text-b2 border border-error/20">
                    {error}
                </div>
            )}

            {isLoading && groups.length === 0 ? (
                <div className="flex items-center justify-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                </div>
            ) : groups.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 px-p4 bg-white/5 border border-white/10 rounded-3xl text-center">
                    <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center text-primary mb-p4">
                        <Users size={40} />
                    </div>
                    <h3 className="text-h3 font-bold text-text-main mb-p2">No Groups Yet</h3>
                    <p className="text-b2 text-subtext max-w-sm mb-p4">
                        Create a group to share expenses with your family, roommates, or travel buddies.
                    </p>
                    <div className="flex gap-p3">
                        <Button text="Create Your First Group" onClick={() => setShowCreateModal(true)} />
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-p4">
                    {groups.map((group) => (
                        <div
                            key={group.id}
                            onClick={() => selectGroup(group)}
                            className="bg-white/5 border border-white/10 p-p4 rounded-2xl hover:bg-white/10 transition-all cursor-pointer group hover:scale-[1.02] active:scale-[0.98]"
                        >
                            <div className="flex justify-between items-start mb-p3">
                                <div className="p-p5 bg-primary/10 rounded-lg text-primary">
                                    <Users size={20} />
                                </div>
                                <span className="text-b3 font-mono bg-white/5 px-p5 py-1 rounded text-subtext group-hover:text-text-main transition-colors">
                                    #{group.joinCode}
                                </span>
                            </div>
                            <h3 className="text-h4 font-bold text-text-main mb-p5">{group.name}</h3>
                            <p className="text-b3 text-subtext mb-p4 line-clamp-2 h-10">
                                {group.description || 'No description provided'}
                            </p>
                            <div className="flex items-center justify-between border-t border-white/5 pt-p3">
                                <span className="text-b3 text-subtext">
                                    {group.members.length} {group.members.length === 1 ? 'Member' : 'Members'}
                                </span>
                                <span className="text-b3 text-primary font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                                    View Details →
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Create Group Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-p3 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-secondary w-full max-w-md rounded-2xl shadow-2xl border border-white/10 p-p4 space-y-p4 animate-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center mb-p2">
                            <h3 className="text-h4 font-bold text-text-main">Create New Group</h3>
                            <button onClick={() => setShowCreateModal(false)} className="text-subtext hover:text-white">
                                <ArrowLeft size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleCreateGroup} className="space-y-p4">
                            <Input
                                label="Group Name"
                                placeholder="e.g. Family Trip, Roommates"
                                value={groupName}
                                onChange={e => setGroupName(e.target.value)}
                                required
                            />
                            <Input
                                label="Description (Optional)"
                                placeholder="What is this group for?"
                                value={groupDescription}
                                onChange={e => setGroupDescription(e.target.value)}
                            />
                            <div className="flex gap-p3 pt-p2">
                                <Button text="Cancel" variant="secondary" onClick={() => setShowCreateModal(false)} type="button" className="flex-1" />
                                <Button text="Create Group" type="submit" className="flex-1" disabled={isLoading} />
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Join Group Modal */}
            {showJoinModal && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-p3 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-secondary w-full max-w-md rounded-2xl shadow-2xl border border-white/10 p-p4 space-y-p4 animate-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center mb-p2">
                            <h3 className="text-h4 font-bold text-text-main">Join Group</h3>
                            <button onClick={() => setShowJoinModal(false)} className="text-subtext hover:text-white">
                                <ArrowLeft size={20} />
                            </button>
                        </div>
                        <p className="text-b3 text-subtext">Enter the join code shared with you by the group administrator.</p>
                        <form onSubmit={handleJoinGroup} className="space-y-p4">
                            <Input
                                label="Join Code"
                                placeholder="e.g. AB12CD"
                                value={joinCode}
                                onChange={e => setJoinCode(e.target.value.toUpperCase())}
                                className="text-center font-mono text-xl tracking-wider uppercase"
                                maxLength={6}
                                required
                            />
                            <div className="flex gap-p3 pt-p2">
                                <Button text="Cancel" variant="secondary" onClick={() => setShowJoinModal(false)} type="button" className="flex-1" />
                                <Button text="Join Group" type="submit" className="flex-1" disabled={isLoading} />
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Groups;
