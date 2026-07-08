import { useState } from 'react';
import { ExamConfig, ExamRoom } from '../types';
import { Plus, Minus, Hash, RotateCcw, HelpCircle, ChevronRight, Settings, Info, PlusCircle, Trash2 } from 'lucide-react';
import { motion } from 'motion/react';

interface ExamBuilderProps {
  onBuild: (config: ExamConfig, roomSettings: { password?: string; maxStudents: number; lateJoinEnabled: boolean }) => void;
  onCancel: () => void;
  loading: boolean;
}

export default function ExamBuilder({ onBuild, onCancel, loading }: ExamBuilderProps) {
  // Advanced Math configuration state with custom groups
  const [addition, setAddition] = useState({
    enabled: true,
    numQuestions: 10,
    groups: [
      { id: 'add_g1', numQuestions: 10, digits: 2, termsCount: 3, formulaType: 'normal' as const }
    ]
  });

  const [multiplication, setMultiplication] = useState({
    enabled: false,
    numQuestions: 10,
    groups: [
      { id: 'mult_g1', numQuestions: 10, digits1: 2, digits2: 1 }
    ]
  });

  const [division, setDivision] = useState({
    enabled: false,
    numQuestions: 10,
    groups: [
      { id: 'div_g1', numQuestions: 10, dividendDigits: 2, divisorDigits: 1, exactOnly: true, allowRemainder: false }
    ]
  });

  const [general, setGeneral] = useState({
    totalQuestions: 10,
    randomOrder: true,
    durationSeconds: 300, // 5 minutes
    pointsPerQuestion: 10,
    autoSubmit: true,
    showAnswersAfter: true,
    showScoreImmediately: true
  });

  // Room parameters
  const [password, setPassword] = useState('');
  const [maxStudents, setMaxStudents] = useState(50);
  const [lateJoinEnabled, setLateJoinEnabled] = useState(true);

  const [activeTab, setActiveTab] = useState<'addition' | 'multiplication' | 'division' | 'general'>('addition');

  // Addition Groups management helpers
  const addAdditionGroup = () => {
    const newId = `add_g_${Date.now()}`;
    setAddition(prev => ({
      ...prev,
      groups: [...(prev.groups || []), { id: newId, numQuestions: 10, digits: 2, termsCount: 3, formulaType: 'normal' as const }]
    }));
  };

  const removeAdditionGroup = (id: string) => {
    if ((addition.groups || []).length <= 1) return;
    setAddition(prev => ({
      ...prev,
      groups: (prev.groups || []).filter(g => g.id !== id)
    }));
  };

  const updateAdditionGroup = (id: string, fields: Partial<typeof addition.groups[0]>) => {
    setAddition(prev => ({
      ...prev,
      groups: (prev.groups || []).map(g => g.id === id ? { ...g, ...fields } as any : g)
    }));
  };

  // Multiplication Groups management helpers
  const addMultiplicationGroup = () => {
    const newId = `mult_g_${Date.now()}`;
    setMultiplication(prev => ({
      ...prev,
      groups: [...(prev.groups || []), { id: newId, numQuestions: 10, digits1: 2, digits2: 1 }]
    }));
  };

  const removeMultiplicationGroup = (id: string) => {
    if ((multiplication.groups || []).length <= 1) return;
    setMultiplication(prev => ({
      ...prev,
      groups: (prev.groups || []).filter(g => g.id !== id)
    }));
  };

  const updateMultiplicationGroup = (id: string, fields: Partial<typeof multiplication.groups[0]>) => {
    setMultiplication(prev => ({
      ...prev,
      groups: (prev.groups || []).map(g => g.id === id ? { ...g, ...fields } : g)
    }));
  };

  // Division Groups management helpers
  const addDivisionGroup = () => {
    const newId = `div_g_${Date.now()}`;
    setDivision(prev => ({
      ...prev,
      groups: [...(prev.groups || []), { id: newId, numQuestions: 10, dividendDigits: 2, divisorDigits: 1, exactOnly: true, allowRemainder: false }]
    }));
  };

  const removeDivisionGroup = (id: string) => {
    if ((division.groups || []).length <= 1) return;
    setDivision(prev => ({
      ...prev,
      groups: (prev.groups || []).filter(g => g.id !== id)
    }));
  };

  const updateDivisionGroup = (id: string, fields: Partial<typeof division.groups[0]>) => {
    setDivision(prev => ({
      ...prev,
      groups: (prev.groups || []).map(g => g.id === id ? { ...g, ...fields } as any : g)
    }));
  };

  const handleGenerate = () => {
    const totalAdditionQuestions = addition.enabled ? (addition.groups || []).reduce((sum, g) => sum + g.numQuestions, 0) : 0;
    const totalMultiplicationQuestions = multiplication.enabled ? (multiplication.groups || []).reduce((sum, g) => sum + g.numQuestions, 0) : 0;
    const totalDivisionQuestions = division.enabled ? (division.groups || []).reduce((sum, g) => sum + g.numQuestions, 0) : 0;

    // Compile and trigger build
    const compiledConfig: ExamConfig = {
      addition: {
        enabled: addition.enabled,
        numQuestions: totalAdditionQuestions,
        groups: addition.groups
      },
      subtraction: {
        enabled: false,
        numQuestions: 0,
        digits: 2,
        horizontal: true,
        borrowEnabled: true,
        alwaysPositive: true
      },
      multiplication: {
        enabled: multiplication.enabled,
        numQuestions: totalMultiplicationQuestions,
        groups: multiplication.groups
      },
      division: {
        enabled: division.enabled,
        numQuestions: totalDivisionQuestions,
        groups: division.groups
      },
      general: {
        ...general,
        totalQuestions: general.totalQuestions || (
          (addition.enabled ? totalAdditionQuestions : 0) +
          (multiplication.enabled ? totalMultiplicationQuestions : 0) +
          (division.enabled ? totalDivisionQuestions : 0)
        )
      }
    };

    onBuild(compiledConfig, {
      password: password.trim() || undefined,
      maxStudents,
      lateJoinEnabled
    });
  };



  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800 dark:text-white flex items-center gap-2">
            <Settings className="h-6 w-6 text-indigo-500 animate-spin-slow" />
            Advanced Exam Room Builder
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Construct customized real-time mental math competitions
          </p>
        </div>
        <div className="flex gap-2">
          <button
            id="builder_cancel_btn"
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all cursor-pointer"
          >
            Cancel
          </button>
          <button
            id="builder_generate_btn"
            type="button"
            onClick={handleGenerate}
            disabled={loading || (!addition.enabled && !multiplication.enabled && !division.enabled)}
            className="px-5 py-2 text-sm font-bold rounded-xl bg-gradient-to-r from-indigo-500 to-fuchsia-500 text-white hover:opacity-95 shadow-md active:scale-95 disabled:opacity-50 transition-all cursor-pointer"
          >
            {loading ? 'Creating...' : 'Generate Exam Code'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar Tabs */}
        <div className="space-y-1">
          <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-widest pl-3 mb-2">Math Operations</p>
          {[
            { id: 'addition', label: 'Addition Mode', desc: 'Horizontal display, UCMAS rules', enabled: addition.enabled, icon: <Plus className="h-4 w-4" /> },
            { id: 'multiplication', label: 'Multiplication Mode', desc: 'Custom groups & digits', enabled: multiplication.enabled, icon: <Hash className="h-4 w-4" /> },
            { id: 'division', label: 'Division Mode', desc: 'Custom quotients & remainders', enabled: division.enabled, icon: <span className="font-bold text-xs">÷</span> },
          ].map((tab) => (
            <button
              id={`tab_${tab.id}_btn`}
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`w-full flex items-center justify-between text-left p-3.5 rounded-xl border transition-all text-sm cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-indigo-500/10 to-fuchsia-500/10 dark:from-indigo-500/10 dark:to-fuchsia-500/5 border-indigo-500/30 text-indigo-700 dark:text-indigo-400 font-semibold'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`p-1.5 rounded-lg border ${
                  tab.enabled 
                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400' 
                    : 'bg-slate-100 border-slate-200 dark:bg-slate-800 dark:border-slate-800 text-slate-400 dark:text-slate-500'
                }`}>
                  {tab.icon}
                </div>
                <div>
                  <p className="font-semibold leading-tight">{tab.label}</p>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{tab.desc}</p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
            </button>
          ))}

          <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-widest pl-3 mt-6 mb-2">Configurations</p>
          <button
            id="tab_general_btn"
            onClick={() => setActiveTab('general')}
            className={`w-full flex items-center justify-between text-left p-3.5 rounded-xl border transition-all text-sm cursor-pointer ${
              activeTab === 'general'
                ? 'bg-indigo-500/10 dark:bg-indigo-500/10 border-indigo-500/20 text-indigo-600 dark:text-indigo-400 font-semibold'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="p-1.5 rounded-lg border bg-indigo-500/10 border-indigo-500/20 text-indigo-500">
                <Settings className="h-4 w-4" />
              </div>
              <div>
                <p className="font-semibold leading-tight">General & Lobby Settings</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">Rules, timer, security, limits</p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
          </button>
        </div>

        {/* Configurations Panel */}
        <div id="builder_config_panel" className="col-span-1 lg:col-span-3 border border-slate-200/60 dark:border-slate-800/60 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-2xl p-6 shadow-md">
          
          {/* ADDITION CONFIG */}
          {activeTab === 'addition' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="text-lg font-bold text-slate-800 dark:text-white">Addition Configuration</h3>
                  <p className="text-xs text-slate-400 dark:text-slate-500">Enable and tweak custom horizontal addition algorithms with multiple custom question boxes</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    id="add_enable_checkbox"
                    type="checkbox"
                    checked={addition.enabled}
                    onChange={(e) => setAddition({ ...addition, enabled: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 dark:bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:after:bg-slate-300 peer-checked:bg-emerald-500" />
                  <span className="ml-3 text-sm font-semibold text-slate-600 dark:text-slate-300">{addition.enabled ? 'Enabled' : 'Disabled'}</span>
                </label>
              </div>

              {addition.enabled ? (
                <div className="space-y-6">
                  <div className="flex justify-between items-center bg-indigo-50/50 dark:bg-slate-800/20 p-3 rounded-xl border border-indigo-100/10">
                    <span className="text-sm font-semibold text-indigo-700 dark:text-indigo-400">
                      Total Addition Questions: {addition.groups.reduce((sum, g) => sum + g.numQuestions, 0)}
                    </span>
                    <button
                      type="button"
                      onClick={addAdditionGroup}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-indigo-500 hover:bg-indigo-600 text-white transition-all cursor-pointer shadow-sm"
                    >
                      <PlusCircle className="h-3.5 w-3.5" /> Add Question Box
                    </button>
                  </div>

                  <div className="space-y-4">
                    {addition.groups.map((group, index) => (
                      <div key={group.id} className="p-4 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl bg-white dark:bg-slate-950/60 shadow-sm relative space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-black text-indigo-500 uppercase tracking-widest bg-indigo-500/10 px-2.5 py-1 rounded-md">
                            Box {index + 1}
                          </span>
                          {addition.groups.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeAdditionGroup(group.id)}
                              className="text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 p-1.5 rounded-lg transition-all cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                          <div>
                            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">Questions Count</label>
                            <input
                              type="number"
                              min={1}
                              value={group.numQuestions}
                              onChange={(e) => updateAdditionGroup(group.id, { numQuestions: parseInt(e.target.value) || 1 })}
                              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-1.5 focus:ring-indigo-500"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">Number of Digits</label>
                            <select
                              value={group.digits}
                              onChange={(e) => updateAdditionGroup(group.id, { digits: parseInt(e.target.value) })}
                              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-1.5 focus:ring-indigo-500"
                            >
                              <option value={1}>1 Digit</option>
                              <option value={2}>2 Digits</option>
                              <option value={3}>3 Digits</option>
                              <option value={4}>4 Digits</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">Numbers</label>
                            <input
                              type="number"
                              min={2}
                              max={12}
                              value={group.termsCount}
                              onChange={(e) => updateAdditionGroup(group.id, { termsCount: parseInt(e.target.value) || 3 })}
                              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-1.5 focus:ring-indigo-500"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">Formulas</label>
                            <select
                              value={group.formulaType}
                              onChange={(e) => updateAdditionGroup(group.id, { formulaType: e.target.value as any })}
                              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-1.5 focus:ring-indigo-500 font-medium"
                            >
                              <option value="simple">Simple Equations</option>
                              <option value="friend5">Friend of 5 Formulas</option>
                              <option value="friend10">Friend of 10</option>
                              <option value="normal">Normal</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="p-4 bg-indigo-500/5 border border-indigo-500/10 rounded-xl flex gap-3">
                    <Info className="h-5 w-5 text-indigo-500 shrink-0 mt-0.5" />
                    <div className="text-xs text-slate-500 dark:text-slate-400 space-y-1">
                      <p className="font-semibold text-indigo-700 dark:text-indigo-400">💡 Special Mental Math Addition Rules:</p>
                      <p>• Horizontal display format with all plus signs (+) hidden completely!</p>
                      <p>• Exactly ONE subtraction term is randomized (appearing anywhere except first position) for variety.</p>
                      <p>• Formula filters allow you to isolate Simple, Friends of 5 (Complement of 5), or Friends of 10 (Complement of 10) steps.</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 text-slate-400 dark:text-slate-500">
                  <Plus className="h-12 w-12 mx-auto stroke-1 opacity-40 mb-3" />
                  <p>Addition category is currently disabled.</p>
                  <p className="text-xs mt-1">Toggle the checkbox above to enable addition mode.</p>
                </div>
              )}
            </div>
          )}

          {/* MULTIPLICATION CONFIG */}
          {activeTab === 'multiplication' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="text-lg font-bold text-slate-800 dark:text-white">Multiplication Configuration</h3>
                  <p className="text-xs text-slate-400 dark:text-slate-500">Configure custom multiplication groups with custom ranges and digits</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    id="mult_enable_checkbox"
                    type="checkbox"
                    checked={multiplication.enabled}
                    onChange={(e) => setMultiplication({ ...multiplication, enabled: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 dark:bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:after:bg-slate-300 peer-checked:bg-emerald-500" />
                  <span className="ml-3 text-sm font-semibold text-slate-600 dark:text-slate-300">{multiplication.enabled ? 'Enabled' : 'Disabled'}</span>
                </label>
              </div>

              {multiplication.enabled ? (
                <div className="space-y-6">
                  <div className="flex justify-between items-center bg-indigo-50/50 dark:bg-slate-800/20 p-3 rounded-xl border border-indigo-100/10">
                    <span className="text-sm font-semibold text-indigo-700 dark:text-indigo-400">
                      Total Multiplication Questions: {multiplication.groups.reduce((sum, g) => sum + g.numQuestions, 0)}
                    </span>
                    <button
                      type="button"
                      onClick={addMultiplicationGroup}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-indigo-500 hover:bg-indigo-600 text-white transition-all cursor-pointer shadow-sm"
                    >
                      <PlusCircle className="h-3.5 w-3.5" /> Add Question Box
                    </button>
                  </div>

                  <div className="space-y-4">
                    {multiplication.groups.map((group, index) => (
                      <div key={group.id} className="p-4 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl bg-white dark:bg-slate-950/60 shadow-sm relative space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-black text-indigo-500 uppercase tracking-widest bg-indigo-500/10 px-2.5 py-1 rounded-md">
                            Box {index + 1}
                          </span>
                          {multiplication.groups.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeMultiplicationGroup(group.id)}
                              className="text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 p-1.5 rounded-lg transition-all cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">Questions Count</label>
                            <input
                              type="number"
                              min={1}
                              value={group.numQuestions}
                              onChange={(e) => updateMultiplicationGroup(group.id, { numQuestions: parseInt(e.target.value) || 1 })}
                              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-1.5 focus:ring-indigo-500"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">First Term Digits</label>
                            <select
                              value={group.digits1}
                              onChange={(e) => updateMultiplicationGroup(group.id, { digits1: parseInt(e.target.value) })}
                              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-1.5 focus:ring-indigo-500"
                            >
                              <option value={1}>1 Digit</option>
                              <option value={2}>2 Digits</option>
                              <option value={3}>3 Digits</option>
                              <option value={4}>4 Digits</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">Second Term Digits</label>
                            <select
                              value={group.digits2}
                              onChange={(e) => updateMultiplicationGroup(group.id, { digits2: parseInt(e.target.value) })}
                              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-1.5 focus:ring-indigo-500"
                            >
                              <option value={1}>1 Digit</option>
                              <option value={2}>2 Digits</option>
                              <option value={3}>3 Digits</option>
                              <option value={4}>4 Digits</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 text-slate-400 dark:text-slate-500">
                  <Hash className="h-12 w-12 mx-auto stroke-1 opacity-40 mb-3" />
                  <p>Multiplication category is currently disabled.</p>
                  <p className="text-xs mt-1">Toggle the checkbox above to enable multiplication mode.</p>
                </div>
              )}
            </div>
          )}

          {/* DIVISION CONFIG */}
          {activeTab === 'division' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="text-lg font-bold text-slate-800 dark:text-white">Division Configuration</h3>
                  <p className="text-xs text-slate-400 dark:text-slate-500">Configure custom division groups with remainders and restrictions</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    id="div_enable_checkbox"
                    type="checkbox"
                    checked={division.enabled}
                    onChange={(e) => setDivision({ ...division, enabled: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 dark:bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:after:bg-slate-300 peer-checked:bg-emerald-500" />
                  <span className="ml-3 text-sm font-semibold text-slate-600 dark:text-slate-300">{division.enabled ? 'Enabled' : 'Disabled'}</span>
                </label>
              </div>

              {division.enabled ? (
                <div className="space-y-6">
                  <div className="flex justify-between items-center bg-indigo-50/50 dark:bg-slate-800/20 p-3 rounded-xl border border-indigo-100/10">
                    <span className="text-sm font-semibold text-indigo-700 dark:text-indigo-400">
                      Total Division Questions: {division.groups.reduce((sum, g) => sum + g.numQuestions, 0)}
                    </span>
                    <button
                      type="button"
                      onClick={addDivisionGroup}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-indigo-500 hover:bg-indigo-600 text-white transition-all cursor-pointer shadow-sm"
                    >
                      <PlusCircle className="h-3.5 w-3.5" /> Add Question Box
                    </button>
                  </div>

                  <div className="space-y-4">
                    {division.groups.map((group, index) => (
                      <div key={group.id} className="p-4 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl bg-white dark:bg-slate-950/60 shadow-sm relative space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-black text-indigo-500 uppercase tracking-widest bg-indigo-500/10 px-2.5 py-1 rounded-md">
                            Box {index + 1}
                          </span>
                          {division.groups.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeDivisionGroup(group.id)}
                              className="text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 p-1.5 rounded-lg transition-all cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                          <div className="md:col-span-1">
                            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">Questions Count</label>
                            <input
                              type="number"
                              min={1}
                              value={group.numQuestions}
                              onChange={(e) => updateDivisionGroup(group.id, { numQuestions: parseInt(e.target.value) || 1 })}
                              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-1.5 focus:ring-indigo-500"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">Dividend Digits</label>
                            <select
                              value={group.dividendDigits}
                              onChange={(e) => updateDivisionGroup(group.id, { dividendDigits: parseInt(e.target.value) })}
                              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-1.5 focus:ring-indigo-500"
                            >
                              <option value={1}>1 Digit</option>
                              <option value={2}>2 Digits</option>
                              <option value={3}>3 Digits</option>
                              <option value={4}>4 Digits</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">Divisor Digits</label>
                            <select
                              value={group.divisorDigits}
                              onChange={(e) => updateDivisionGroup(group.id, { divisorDigits: parseInt(e.target.value) })}
                              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-1.5 focus:ring-indigo-500"
                            >
                              <option value={1}>1 Digit</option>
                              <option value={2}>2 Digits</option>
                              <option value={3}>3 Digits</option>
                            </select>
                          </div>

                          <div className="flex items-center pt-5">
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={group.exactOnly}
                                onChange={(e) => updateDivisionGroup(group.id, { exactOnly: e.target.checked, allowRemainder: e.target.checked ? false : group.allowRemainder })}
                                className="rounded text-indigo-500 focus:ring-indigo-500 h-4 w-4"
                              />
                              <span className="text-xs text-slate-600 dark:text-slate-400 font-semibold">Exact Only</span>
                            </label>
                          </div>

                          <div className="flex items-center pt-5">
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="checkbox"
                                disabled={group.exactOnly}
                                checked={group.allowRemainder && !group.exactOnly}
                                onChange={(e) => updateDivisionGroup(group.id, { allowRemainder: e.target.checked })}
                                className="rounded text-indigo-500 focus:ring-indigo-500 h-4 w-4 disabled:opacity-40"
                              />
                              <span className="text-xs text-slate-600 dark:text-slate-400 font-semibold disabled:opacity-40">With Remainders</span>
                            </label>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 text-slate-400 dark:text-slate-500">
                  <span className="text-3xl font-black block leading-none opacity-40 mb-3 text-slate-400">÷</span>
                  <p>Division category is currently disabled.</p>
                  <p className="text-xs mt-1">Toggle the checkbox above to enable division mode.</p>
                </div>
              )}
            </div>
          )}

          {/* GENERAL & LOBBY SETTINGS */}
          {activeTab === 'general' && (
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-slate-800 dark:text-white pb-4 border-b border-slate-100 dark:border-slate-800">
                General Rules & Room Controls
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-600 dark:text-slate-300 mb-2">Total Questions Limit</label>
                  <input
                    id="gen_total_questions"
                    type="number"
                    min={1}
                    value={general.totalQuestions}
                    onChange={(e) => setGeneral({ ...general, totalQuestions: parseInt(e.target.value) || 10 })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block">Maximum questions across all enabled modes. Set 0 for uncapped sum.</span>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-600 dark:text-slate-300 mb-2">Exam Duration (Minutes)</label>
                  <input
                    id="gen_duration"
                    type="number"
                    min={1}
                    value={Math.round(general.durationSeconds / 60)}
                    onChange={(e) => setGeneral({ ...general, durationSeconds: (parseInt(e.target.value) || 5) * 60 })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block">Auto-submits student exam when timer hits zero.</span>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-600 dark:text-slate-300 mb-2">Points per Correct Answer</label>
                  <input
                    id="gen_points"
                    type="number"
                    min={1}
                    value={general.pointsPerQuestion}
                    onChange={(e) => setGeneral({ ...general, pointsPerQuestion: parseInt(e.target.value) || 10 })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-600 dark:text-slate-300 mb-2">Release Scores</label>
                  <div className="flex gap-4 mt-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        id="gen_release_immediately"
                        type="radio"
                        checked={general.showScoreImmediately}
                        onChange={() => setGeneral({ ...general, showScoreImmediately: true })}
                        className="text-indigo-500 focus:ring-indigo-500"
                      />
                      <span className="text-sm text-slate-600 dark:text-slate-300">Show score immediately</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        id="gen_release_later"
                        type="radio"
                        checked={!general.showScoreImmediately}
                        onChange={() => setGeneral({ ...general, showScoreImmediately: false })}
                        className="text-indigo-500 focus:ring-indigo-500"
                      />
                      <span className="text-sm text-slate-600 dark:text-slate-300">Release after exam ends</span>
                    </label>
                  </div>
                </div>

                <div className="md:col-span-2 pb-4 border-b border-slate-100 dark:border-slate-800 mt-2">
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">Optional Security & Lobby Settings</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Room Password (Optional)</label>
                      <input
                        id="room_password_input"
                        type="text"
                        placeholder="Leave blank for public room"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Max Students Limit</label>
                      <input
                        id="room_max_students"
                        type="number"
                        min={1}
                        max={200}
                        value={maxStudents}
                        onChange={(e) => setMaxStudents(parseInt(e.target.value) || 50)}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>
                </div>

                <div className="md:col-span-2 flex flex-wrap gap-6 mt-2">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      id="gen_random_checkbox"
                      type="checkbox"
                      checked={general.randomOrder}
                      onChange={(e) => setGeneral({ ...general, randomOrder: e.target.checked })}
                      className="rounded text-indigo-500 focus:ring-indigo-500"
                    />
                    <span className="text-sm text-slate-600 dark:text-slate-300">Randomize question order for students</span>
                  </label>

                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      id="gen_latejoin_checkbox"
                      type="checkbox"
                      checked={lateJoinEnabled}
                      onChange={(e) => setLateJoinEnabled(e.target.checked)}
                      className="rounded text-indigo-500 focus:ring-indigo-500"
                    />
                    <span className="text-sm text-slate-600 dark:text-slate-300">Allow late-joining after quiz starts</span>
                  </label>

                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      id="gen_show_answers_checkbox"
                      type="checkbox"
                      checked={general.showAnswersAfter}
                      onChange={(e) => setGeneral({ ...general, showAnswersAfter: e.target.checked })}
                      className="rounded text-indigo-500 focus:ring-indigo-500"
                    />
                    <span className="text-sm text-slate-600 dark:text-slate-300">Reveal correct answers to students upon submission</span>
                  </label>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
