'use client';

import { useState, useMemo, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  Check, 
  AlertTriangle, 
  RefreshCw, 
  TrendingUp, 
  Clock, 
  ShoppingCart, 
  HelpCircle, 
  Sparkles,
  RotateCcw,
  PlusCircle,
  X,
  ChefHat,
  Sun,
  Moon
} from 'lucide-react';

interface Meal {
  id: string;
  time: string;
  type: string;
  name: string;
  protein: number;
  actions: string[];
  tip?: string;
  checked: boolean;
  isCustom?: boolean;
}

interface SwapOption {
  name: string;
  price: number;
}

interface GroceryItem {
  id: string;
  name: string;
  price: number;
  originalPrice: number;
  checked: boolean;
  category: 'Produce' | 'Dairy & Refrigerated' | 'Pantry & Protein';
  swapOptions: SwapOption[];
  activeSwap: SwapOption | null;
  hasAlert?: boolean;
  isCustom?: boolean;
}

const INITIAL_CONTEXT = ['Busy Work Day', 'Vegetarian', 'Budget: ₹2,000', 'Prot: 150g'];

const INITIAL_MEALS: Meal[] = [
  {
    id: 'meal-1',
    time: '07:30 AM',
    type: 'BREAKFAST',
    name: 'Greek Yogurt & Berry Parfait',
    protein: 30,
    actions: ['Quick 5-min assembly'],
    tip: 'Eat before morning commute',
    checked: false
  },
  {
    id: 'meal-2',
    time: '01:00 PM',
    type: 'LUNCH',
    name: 'Chickpea Salad Wrap',
    protein: 25,
    actions: ['Eat pre-packed lunch'],
    tip: 'Add lemon juice for freshness',
    checked: false
  },
  {
    id: 'meal-3',
    time: '07:00 PM',
    type: 'DINNER',
    name: 'Crispy Tofu Stir Fry & Rice',
    protein: 70,
    actions: ['Press tofu at 6:30 PM', '20-min active cooking'],
    tip: 'Use sesame oil for authentic aroma',
    checked: false
  }
];

const INITIAL_GROCERY_ITEMS: GroceryItem[] = [
  // Produce
  {
    id: 'g-1',
    name: 'Mixed Berries',
    price: 240,
    originalPrice: 240,
    checked: true,
    category: 'Produce',
    swapOptions: [],
    activeSwap: null
  },
  {
    id: 'g-2',
    name: 'Spinach',
    price: 160,
    originalPrice: 160,
    checked: false,
    category: 'Produce',
    swapOptions: [
      { name: 'Frozen Spinach', price: 80 },
      { name: 'Local Lettuce', price: 100 }
    ],
    activeSwap: null
  },
  {
    id: 'g-3',
    name: 'Onion',
    price: 80,
    originalPrice: 80,
    checked: false,
    category: 'Produce',
    swapOptions: [],
    activeSwap: null
  },
  // Dairy & Refrigerated
  {
    id: 'g-4',
    name: 'Greek Yogurt',
    price: 360,
    originalPrice: 360,
    checked: true,
    category: 'Dairy & Refrigerated',
    swapOptions: [],
    activeSwap: null
  },
  {
    id: 'g-5',
    name: 'Feta Cheese',
    price: 240,
    originalPrice: 240,
    checked: false,
    category: 'Dairy & Refrigerated',
    swapOptions: [
      { name: 'Local Paneer', price: 120 },
      { name: 'Omit Feta', price: 0 }
    ],
    activeSwap: null
  },
  // Pantry & Protein
  {
    id: 'g-6',
    name: 'Tofu (Firm)',
    price: 400,
    originalPrice: 400,
    checked: false,
    category: 'Pantry & Protein',
    swapOptions: [
      { name: 'Canned Lentils', price: 160 }
    ],
    activeSwap: null,
    hasAlert: true
  },
  {
    id: 'g-7',
    name: 'Chickpeas',
    price: 120,
    originalPrice: 120,
    checked: false,
    category: 'Pantry & Protein',
    swapOptions: [],
    activeSwap: null
  },
  {
    id: 'g-8',
    name: 'Brown Rice',
    price: 160,
    originalPrice: 160,
    checked: false,
    category: 'Pantry & Protein',
    swapOptions: [],
    activeSwap: null
  }
];

export default function SmartMealPlanner() {
  // Theme state
  const [isDarkMode, setIsDarkMode] = useState(true);

  // Sync theme class to document element
  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Application State
  const [contextBadges, setContextBadges] = useState<string[]>(INITIAL_CONTEXT);
  const [newBadgeText, setNewBadgeText] = useState('');
  
  const [meals, setMeals] = useState<Meal[]>(INITIAL_MEALS);
  const [groceryItems, setGroceryItems] = useState<GroceryItem[]>(INITIAL_GROCERY_ITEMS);
  
  // Custom Add Forms state
  const [isAddingMeal, setIsAddingMeal] = useState(false);
  const [newMealName, setNewMealName] = useState('');
  const [newMealTime, setNewMealTime] = useState('08:00 AM');
  const [newMealType, setNewMealType] = useState('BREAKFAST');
  const [newMealProtein, setNewMealProtein] = useState(20);
  const [newMealAction, setNewMealAction] = useState('');
  const [newMealTip, setNewMealTip] = useState('');
  
  const [isAddingIngredient, setIsAddingIngredient] = useState(false);
  const [newIngName, setNewIngName] = useState('');
  const [newIngPrice, setNewIngPrice] = useState(100);
  const [newIngCategory, setNewIngCategory] = useState<'Produce' | 'Dairy & Refrigerated' | 'Pantry & Protein'>('Produce');
  
  // Active swap menu toggles per item ID
  const [activeSwapMenuId, setActiveSwapMenuId] = useState<string | null>(null);

  // Targets dynamically parsed from active context constraint badges
  const BUDGET_LIMIT = useMemo(() => {
    const badge = contextBadges.find(b => b.toLowerCase().includes('budget'));
    if (badge) {
      const cleanNum = badge.replace(/[^0-9]/g, '');
      const parsed = parseInt(cleanNum, 10);
      if (!isNaN(parsed) && parsed > 0) return parsed;
    }
    return 2000; // default fallback
  }, [contextBadges]);

  const PROTEIN_GOAL = useMemo(() => {
    const badge = contextBadges.find(b => b.toLowerCase().includes('prot') || b.toLowerCase().includes('protein'));
    if (badge) {
      const cleanNum = badge.replace(/[^0-9]/g, '');
      const parsed = parseInt(cleanNum, 10);
      if (!isNaN(parsed) && parsed > 0) return parsed;
    }
    return 150; // default fallback
  }, [contextBadges]);

  // Dynamic calculations
  const totalCost = useMemo(() => {
    return groceryItems.reduce((sum, item) => sum + item.price, 0);
  }, [groceryItems]);

  const totalProtein = useMemo(() => {
    return meals.reduce((sum, meal) => sum + (meal.checked ? meal.protein : 0), 0);
  }, [meals]);

  const proteinPercentage = useMemo(() => {
    return Math.min(Math.round((totalProtein / PROTEIN_GOAL) * 100), 100);
  }, [totalProtein, PROTEIN_GOAL]);

  const budgetPercentage = useMemo(() => {
    return Math.min(Math.round((totalCost / BUDGET_LIMIT) * 100), 100);
  }, [totalCost, BUDGET_LIMIT]);

  const isOverBudget = totalCost > BUDGET_LIMIT;

  // Handler functions
  const handleMealCheck = (id: string) => {
    setMeals(prev => prev.map(m => m.id === id ? { ...m, checked: !m.checked } : m));
  };

  const handleGroceryCheck = (id: string) => {
    setGroceryItems(prev => prev.map(item => item.id === id ? { ...item, checked: !item.checked } : item));
  };

  const handleRemoveMeal = (id: string) => {
    setMeals(prev => prev.filter(m => m.id !== id));
  };

  const handleRemoveGroceryItem = (id: string) => {
    setGroceryItems(prev => prev.filter(item => item.id !== id));
  };

  const handleSwapItem = (itemId: string, option: SwapOption | null) => {
    setGroceryItems(prev => prev.map(item => {
      if (item.id === itemId) {
        const price = option ? option.price : item.originalPrice;
        const name = option ? option.name : item.id === 'g-6' ? 'Tofu (Firm)' : item.id === 'g-2' ? 'Spinach' : item.id === 'g-5' ? 'Feta Cheese' : item.name;
        
        // Dynamic Dinner renaming if Tofu is swapped
        if (item.id === 'g-6') {
          const newDinnerName = option ? `Crispy ${option.name} Stir Fry & Rice` : 'Crispy Tofu Stir Fry & Rice';
          const newDinnerAction = option ? ['Cook lentils in saucepan', '20-min active cooking'] : ['Press tofu at 6:30 PM', '20-min active cooking'];
          setMeals(prevMeals => prevMeals.map(m => m.id === 'meal-3' ? { ...m, name: newDinnerName, actions: newDinnerAction } : m));
        }

        return {
          ...item,
          name,
          price,
          activeSwap: option,
          hasAlert: item.id === 'g-6' && option === null // Re-enable alert if tofu is un-swapped
        };
      }
      return item;
    }));
    setActiveSwapMenuId(null);
  };

  const handleAddContextBadge = (e: React.FormEvent) => {
    e.preventDefault();
    if (newBadgeText.trim() && !contextBadges.includes(newBadgeText.trim())) {
      setContextBadges(prev => [...prev, newBadgeText.trim()]);
      setNewBadgeText('');
    }
  };

  const handleRemoveContextBadge = (badge: string) => {
    setContextBadges(prev => prev.filter(b => b !== badge));
  };

  const handleAddMeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMealName.trim()) return;

    const newMeal: Meal = {
      id: `meal-custom-${Date.now()}`,
      time: newMealTime,
      type: newMealType,
      name: newMealName,
      protein: Number(newMealProtein) || 0,
      actions: newMealAction.trim() ? [newMealAction.trim()] : ['Quick preparation'],
      tip: newMealTip.trim() || undefined,
      checked: false,
      isCustom: true
    };

    setMeals(prev => {
      const updated = [...prev, newMeal];
      return updated.sort((a, b) => parseTimeToMinutes(a.time) - parseTimeToMinutes(b.time));
    });

    // Reset fields
    setNewMealName('');
    setNewMealAction('');
    setNewMealTip('');
    setIsAddingMeal(false);
  };

  const handleAddIngredient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newIngName.trim()) return;

    const newItem: GroceryItem = {
      id: `g-custom-${Date.now()}`,
      name: newIngName,
      price: Number(newIngPrice) || 0,
      originalPrice: Number(newIngPrice) || 0,
      checked: false,
      category: newIngCategory,
      swapOptions: [],
      activeSwap: null,
      isCustom: true
    };

    setGroceryItems(prev => [...prev, newItem]);
    setNewIngName('');
    setNewIngPrice(100);
    setIsAddingIngredient(false);
  };

  const handleReset = () => {
    setMeals(INITIAL_MEALS.map(m => ({ ...m })));
    setGroceryItems(INITIAL_GROCERY_ITEMS.map(g => ({ ...g })));
    setContextBadges(INITIAL_CONTEXT);
    setActiveSwapMenuId(null);
  };

  const parseTimeToMinutes = (timeStr: string) => {
    try {
      const [time, modifier] = timeStr.split(' ');
      let [hours, minutes] = time.split(':').map(Number);
      if (hours === 12) {
        hours = 0;
      }
      if (modifier === 'PM') {
        hours += 12;
      }
      return hours * 60 + minutes;
    } catch {
      return 0;
    }
  };

  // Preset Configurations
  const applyPreset = (presetType: 'workout' | 'budget') => {
    if (presetType === 'workout') {
      setContextBadges(['High Intensity Day', 'Non-Vegetarian', 'Budget: ₹2,500', 'Prot: 180g']);
      const chickenSnack: Meal = {
        id: 'meal-workout-1',
        time: '04:30 PM',
        type: 'SNACK',
        name: 'Grilled Chicken & Paneer Roll',
        protein: 45,
        actions: ['Marinate paneer/chicken', 'Pan-fry for 8 mins'],
        tip: 'Perfect post-workout snack',
        checked: false,
        isCustom: true
      };
      setMeals(prev => {
        const filtered = prev.filter(m => m.id !== 'meal-workout-1');
        return [...filtered, chickenSnack].sort((a, b) => parseTimeToMinutes(a.time) - parseTimeToMinutes(b.time));
      });
      setGroceryItems(prev => {
        const filtered = prev.filter(i => i.id !== 'g-workout-paneer');
        return [...filtered, {
          id: 'g-workout-paneer',
          name: 'Fresh Paneer / Chicken Breast',
          price: 280,
          originalPrice: 280,
          checked: false,
          category: 'Pantry & Protein',
          swapOptions: [],
          activeSwap: null,
          isCustom: true
        }];
      });
    } else if (presetType === 'budget') {
      setContextBadges(['Hostel Budget Day', 'Vegan', 'Budget: ₹1,200', 'Prot: 100g']);
      setGroceryItems(prev => prev.map(item => {
        if (item.id === 'g-2') { // Spinach
          return { ...item, name: 'Frozen Spinach', price: 80, activeSwap: item.swapOptions[0], hasAlert: false };
        }
        if (item.id === 'g-5') { // Feta
          return { ...item, name: 'Omit Feta', price: 0, activeSwap: item.swapOptions[1], hasAlert: false };
        }
        if (item.id === 'g-6') { // Tofu
          setMeals(prevMeals => prevMeals.map(m => m.id === 'meal-3' ? { 
            ...m, 
            name: 'Crispy Canned Lentils Stir Fry & Rice',
            actions: ['Cook lentils in saucepan', '20-min active cooking']
          } : m));
          return { ...item, name: 'Canned Lentils', price: 160, activeSwap: item.swapOptions[0], hasAlert: false };
        }
        return item;
      }));
    }
  };

  return (
    <div className="flex-1 w-full max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8 transition-colors duration-400">
      {/* App Main Shell */}
      <div className="glass-panel rounded-3xl overflow-hidden shadow-2xl border border-slate-200/80 dark:border-white/10 glow-accent transition-all duration-400">
        
        {/* Wireframe Header Banner */}
        <div className="bg-gradient-to-r from-orange-500/10 via-amber-500/5 to-indigo-500/10 dark:from-orange-500/20 dark:via-amber-500/10 dark:to-indigo-500/20 border-b border-slate-200 dark:border-white/10 px-6 py-8 sm:px-8 relative overflow-hidden transition-colors duration-400">
          <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/5 dark:bg-orange-500/10 rounded-full blur-3xl pointer-events-none -mr-32 -mt-32"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-500/5 dark:bg-indigo-500/10 rounded-full blur-3xl pointer-events-none -ml-32 -mb-32"></div>
          
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 relative z-10">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2.5 bg-orange-500/10 dark:bg-orange-500/20 rounded-xl border border-orange-500/20 dark:border-orange-500/30 text-orange-500 dark:text-orange-400 glow-accent">
                  <ChefHat className="w-8 h-8" />
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-orange-500 via-amber-500 to-yellow-500 dark:from-orange-400 dark:via-amber-300 dark:to-yellow-200 bg-clip-text text-transparent">
                  SMART MEAL PLANNER & COOKING TO-DO
                </h1>
              </div>
              <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base max-w-2xl font-light">
                Tailored recipes, interactive check-offs, and intelligent ingredient swap engines based on your constraints.
              </p>
            </div>
            
            {/* Header Buttons (Presets & Theme Switcher) */}
            <div className="flex items-center flex-wrap gap-3">
              <button 
                onClick={() => applyPreset('workout')}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 dark:bg-indigo-500/15 dark:hover:bg-indigo-500/25 border border-indigo-500/20 dark:border-indigo-500/30 text-indigo-600 dark:text-indigo-300 transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" /> High Protein Preset
              </button>
              <button 
                onClick={() => applyPreset('budget')}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 dark:bg-emerald-500/15 dark:hover:bg-emerald-500/25 border border-emerald-500/20 dark:border-emerald-500/30 text-emerald-600 dark:text-emerald-300 transition-all cursor-pointer flex items-center gap-1.5"
              >
                <TrendingUp className="w-3.5 h-3.5" /> Budget Optimizer Preset
              </button>
              
              {/* Seamless Dark/Light Switcher */}
              <button 
                onClick={() => setIsDarkMode(!isDarkMode)}
                className="p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 transition-all cursor-pointer flex items-center justify-center shadow-sm"
                title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
              >
                {isDarkMode ? (
                  <Sun className="w-4 h-4 text-amber-500 stroke-[2.5] animate-in spin-in duration-300" />
                ) : (
                  <Moon className="w-4 h-4 text-indigo-600 stroke-[2.5] animate-in spin-in duration-300" />
                )}
              </button>
            </div>
          </div>

          {/* Context badges container */}
          <div className="mt-8 pt-6 border-t border-slate-200 dark:border-white/5">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-3">Context Constraints</span>
            <div className="flex flex-wrap items-center gap-2">
              {contextBadges.map((badge, idx) => (
                <span 
                  key={idx}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:bg-red-500/10 hover:border-red-500/25 hover:text-red-600 dark:hover:text-red-300 transition-all cursor-pointer group"
                  onClick={() => handleRemoveContextBadge(badge)}
                  title="Click to remove constraint"
                >
                  {badge}
                  <X className="w-3 h-3 text-slate-400 dark:text-slate-500 group-hover:text-red-500 transition-colors" />
                </span>
              ))}
              
              <form onSubmit={handleAddContextBadge} className="inline-flex items-center gap-1.5">
                <input 
                  type="text" 
                  placeholder="+ Add constraint (e.g. Gluten-Free)"
                  value={newBadgeText}
                  onChange={(e) => setNewBadgeText(e.target.value)}
                  className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-white/5 rounded-full px-3.5 py-1.5 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:border-orange-500/50 focus:ring-1 focus:ring-orange-500/30 w-52 transition-all"
                />
                <button 
                  type="submit"
                  className="p-1.5 bg-orange-500/10 border border-orange-500/20 text-orange-600 dark:text-orange-400 rounded-full hover:bg-orange-500/20 hover:border-orange-500/40 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Dynamic Trackers Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 border-b border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-slate-950/40 transition-colors duration-400">
          
          {/* Budget Feasibility */}
          <div className="p-6 sm:p-8 border-b md:border-b-0 md:border-r border-slate-200 dark:border-white/10 relative">
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                📊 Budget Feasibility
              </span>
              <span className={`px-2.5 py-1 text-xs font-bold rounded-lg ${isOverBudget ? 'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 glow-accent' : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 glow-success'}`}>
                Status: {isOverBudget ? 'Over Budget' : 'On Track'}
              </span>
            </div>
            <div className="flex justify-between items-baseline mb-2">
              <span className={`text-2xl font-bold tracking-tight ${isOverBudget ? 'text-red-500' : 'text-slate-900 dark:text-slate-100'}`}>
                ₹{totalCost.toFixed(2)} <span className="text-xs font-light text-slate-400 dark:text-slate-500">/ ₹{BUDGET_LIMIT.toFixed(2)}</span>
              </span>
              {isOverBudget && (
                <span className="text-xs text-red-500 dark:text-red-400 flex items-center gap-1 animate-pulse">
                  <AlertTriangle className="w-3.5 h-3.5" /> Exceeds budget by ₹{(totalCost - BUDGET_LIMIT).toFixed(2)}!
                </span>
              )}
            </div>
            
            {/* Progress Bar */}
            <div className="w-full bg-slate-200 dark:bg-slate-900 rounded-full h-3 overflow-hidden border border-slate-200/50 dark:border-white/5">
              <div 
                className={`h-full rounded-full transition-all duration-500 ${isOverBudget ? 'bg-gradient-to-r from-red-500 to-rose-600 glow-accent' : 'bg-gradient-to-r from-emerald-500 to-teal-400 glow-success'}`}
                style={{ width: `${budgetPercentage}%` }}
              ></div>
            </div>
          </div>

          {/* Protein Tracker */}
          <div className="p-6 sm:p-8">
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                💪 Protein Tracker
              </span>
              <span className={`px-2.5 py-1 text-xs font-bold rounded-lg ${totalProtein >= PROTEIN_GOAL ? 'bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 border border-indigo-500/20 dark:border-indigo-500/30 glow-protein' : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200/50 dark:border-white/5'}`}>
                {totalProtein >= PROTEIN_GOAL ? 'Goal Met! 🎉' : `+${PROTEIN_GOAL - totalProtein}g needed`}
              </span>
            </div>
            <div className="flex justify-between items-baseline mb-2">
              <span className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {totalProtein}g <span className="text-xs font-light text-slate-400 dark:text-slate-500">/ {PROTEIN_GOAL}g</span>
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {meals.filter(m => m.checked).length} of {meals.length} meals eaten
              </span>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-slate-200 dark:bg-slate-900 rounded-full h-3 overflow-hidden border border-slate-200/50 dark:border-white/5">
              <div 
                className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-full transition-all duration-500 glow-protein"
                style={{ width: `${proteinPercentage}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Dashboard Columns Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
          
          {/* Column 1: Daily Meal Timeline */}
          <div className="lg:col-span-7 p-6 sm:p-8 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-white/10 transition-colors duration-400">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Clock className="w-5 h-5 text-orange-500 dark:text-orange-400" />
                1. 🕒 DAILY MEAL TIMELINE
              </h2>
              <button 
                onClick={() => setIsAddingMeal(!isAddingMeal)}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-orange-500/10 hover:bg-orange-500/20 text-orange-600 dark:text-orange-400 border border-orange-500/20 rounded-xl transition-colors cursor-pointer"
              >
                <PlusCircle className="w-3.5 h-3.5" /> Add Meal
              </button>
            </div>

            {/* Add Custom Meal Form Accordion */}
            {isAddingMeal && (
              <form onSubmit={handleAddMeal} className="mb-6 p-5 rounded-2xl bg-slate-100/70 dark:bg-slate-900/40 border border-slate-200 dark:border-white/5 space-y-4 animate-in fade-in slide-in-from-top-4 duration-200">
                <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Add Custom Cooking Event</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-1">Time</label>
                    <input 
                      type="text" 
                      value={newMealTime}
                      onChange={(e) => setNewMealTime(e.target.value)}
                      placeholder="e.g. 07:30 AM" 
                      className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 text-sm text-slate-700 dark:text-slate-300 focus:outline-none focus:border-orange-500"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-1">Meal Category</label>
                    <select 
                      value={newMealType}
                      onChange={(e) => setNewMealType(e.target.value)}
                      className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 text-sm text-slate-700 dark:text-slate-300 focus:outline-none focus:border-orange-500"
                    >
                      <option value="BREAKFAST">BREAKFAST</option>
                      <option value="LUNCH">LUNCH</option>
                      <option value="DINNER">DINNER</option>
                      <option value="SNACK">SNACK</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-1">Protein (grams)</label>
                    <input 
                      type="number" 
                      value={newMealProtein}
                      onChange={(e) => setNewMealProtein(Number(e.target.value))}
                      placeholder="e.g. 30" 
                      className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 text-sm text-slate-700 dark:text-slate-300 focus:outline-none focus:border-orange-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-1">Meal Name / Description</label>
                  <input 
                    type="text" 
                    value={newMealName}
                    onChange={(e) => setNewMealName(e.target.value)}
                    placeholder="e.g. Oats & Peanut Butter Shake" 
                    className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 text-sm text-slate-700 dark:text-slate-300 focus:outline-none focus:border-orange-500"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-1">Kitchen Action / Steps</label>
                    <input 
                      type="text" 
                      value={newMealAction}
                      onChange={(e) => setNewMealAction(e.target.value)}
                      placeholder="e.g. Blend ingredients together" 
                      className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 text-sm text-slate-700 dark:text-slate-300 focus:outline-none focus:border-orange-500"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-1">Pro Tip</label>
                    <input 
                      type="text" 
                      value={newMealTip}
                      onChange={(e) => setNewMealTip(e.target.value)}
                      placeholder="e.g. Serve cold for better flavor" 
                      className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 text-sm text-slate-700 dark:text-slate-300 focus:outline-none focus:border-orange-500"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button 
                    type="button" 
                    onClick={() => setIsAddingMeal(false)}
                    className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="px-4 py-2 text-xs font-semibold rounded-xl bg-orange-500 hover:bg-orange-600 text-white"
                  >
                    Add Meal to Timeline
                  </button>
                </div>
              </form>
            )}

            {/* Chronological Meal Cards */}
            <div className="relative border-l border-slate-200 dark:border-white/10 pl-6 ml-3 space-y-6">
              
              {meals.map((meal) => (
                <div key={meal.id} className="relative group">
                  
                  {/* Timeline bullet nodes */}
                  <div 
                    onClick={() => handleMealCheck(meal.id)}
                    className={`absolute -left-[31px] top-1.5 w-4.5 h-4.5 rounded-full border-2 cursor-pointer transition-all duration-350 ${
                      meal.checked 
                        ? 'bg-orange-500 border-orange-500 scale-110 shadow-[0_0_10px_rgba(249,115,22,0.6)]' 
                        : 'bg-white dark:bg-slate-950 border-slate-300 dark:border-white/20 hover:border-orange-500/60'
                    }`}
                  >
                    {meal.checked && <Check className="w-3.5 h-3.5 text-slate-950 dark:text-slate-950 stroke-[3]" />}
                  </div>

                  {/* Meal Content Card */}
                  <div className={`glass-card p-5 rounded-2xl ${meal.checked ? 'border-emerald-500/20 bg-emerald-500/5 dark:bg-emerald-500/10' : ''}`}>
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest bg-slate-200/60 dark:bg-white/5 border border-slate-200 dark:border-white/5 px-2.5 py-0.5 rounded-full">
                            {meal.time}
                          </span>
                          <span className="text-[10px] font-black text-orange-500 dark:text-orange-400 uppercase tracking-wider">
                            {meal.type}
                          </span>
                          <span className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-wider bg-indigo-500/10 px-2 py-0.5 rounded-md">
                            {meal.protein}g Protein
                          </span>
                        </div>
                        <h3 className={`text-base font-bold text-slate-800 dark:text-slate-100 ${meal.checked ? 'line-through text-slate-400 dark:text-slate-400' : ''}`}>
                          {meal.name}
                        </h3>
                      </div>
                      
                      {/* Actions (Checkbox or custom Delete) */}
                      <div className="flex items-center gap-2.5">
                        <button
                          onClick={() => handleMealCheck(meal.id)}
                          className={`px-3 py-1 text-xs font-semibold rounded-lg border transition-all ${
                            meal.checked 
                              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400' 
                              : 'bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-400 hover:border-orange-500/30 dark:hover:border-orange-500/30 hover:text-slate-800 dark:hover:text-slate-200'
                          }`}
                        >
                          {meal.checked ? 'Eaten' : 'Mark Eaten'}
                        </button>
                        {meal.isCustom && (
                          <button 
                            onClick={() => handleRemoveMeal(meal.id)}
                            className="p-1.5 bg-slate-100 dark:bg-slate-900 text-slate-400 dark:text-slate-500 hover:text-red-500 hover:bg-red-500/10 border border-slate-200 dark:border-white/5 rounded-lg transition-colors"
                            title="Delete custom meal"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Meal actions list */}
                    <div className="mt-4 pt-3 border-t border-slate-200 dark:border-white/5 space-y-1.5">
                      {meal.actions.map((act, index) => (
                        <p key={index} className="text-xs text-slate-500 dark:text-slate-400 flex items-start gap-1.5">
                          <span className="text-orange-500 font-bold">•</span>
                          <span className="font-light">Action: {act}</span>
                        </p>
                      ))}
                      {meal.tip && (
                        <p className="text-xs text-amber-800 dark:text-amber-300/85 flex items-start gap-1.5 bg-amber-500/5 px-2.5 py-1.5 rounded-lg border border-amber-500/10 mt-1">
                          <HelpCircle className="w-3.5 h-3.5 mt-0.5 text-amber-600 dark:text-amber-400 flex-shrink-0" />
                          <span className="font-light"><strong className="font-bold">Tip:</strong> {meal.tip}</span>
                        </p>
                      )}
                    </div>

                  </div>
                </div>
              ))}

            </div>

          </div>

          {/* Column 2: Smart Grocery List */}
          <div className="lg:col-span-5 p-6 sm:p-8 bg-slate-100/20 dark:bg-slate-950/20 transition-colors duration-400">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-indigo-500 dark:text-indigo-400" />
                2. 🛒 SMART GROCERY LIST
              </h2>
              <button 
                onClick={() => setIsAddingIngredient(!isAddingIngredient)}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 rounded-xl transition-colors cursor-pointer"
              >
                <PlusCircle className="w-3.5 h-3.5" /> Add Item
              </button>
            </div>

            {/* Add Custom Ingredient Accordion */}
            {isAddingIngredient && (
              <form onSubmit={handleAddIngredient} className="mb-6 p-5 rounded-2xl bg-slate-100/70 dark:bg-slate-900/40 border border-slate-200 dark:border-white/5 space-y-4 animate-in fade-in slide-in-from-top-4 duration-200">
                <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Add Custom Ingredient</h3>
                
                <div className="space-y-3">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1">Item Name</label>
                    <input 
                      type="text" 
                      value={newIngName}
                      onChange={(e) => setNewIngName(e.target.value)}
                      placeholder="e.g. Almond Milk" 
                      className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 text-sm text-slate-700 dark:text-slate-300 focus:outline-none focus:border-indigo-500"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1">Price (₹)</label>
                      <input 
                        type="number" 
                        value={newIngPrice}
                        onChange={(e) => setNewIngPrice(Number(e.target.value))}
                        placeholder="e.g. 150" 
                        className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 text-sm text-slate-700 dark:text-slate-300 focus:outline-none focus:border-indigo-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1">Category</label>
                      <select 
                        value={newIngCategory}
                        onChange={(e) => setNewIngCategory(e.target.value as any)}
                        className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 text-sm text-slate-700 dark:text-slate-300 focus:outline-none focus:border-indigo-500"
                      >
                        <option value="Produce">Produce</option>
                        <option value="Dairy & Refrigerated">Dairy & Refrigerated</option>
                        <option value="Pantry & Protein">Pantry & Protein</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button 
                    type="button" 
                    onClick={() => setIsAddingIngredient(false)}
                    className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="px-4 py-2 text-xs font-semibold rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white"
                  >
                    Add Ingredient
                  </button>
                </div>
              </form>
            )}

            {/* Categorized Grocery list */}
            {['Produce', 'Dairy & Refrigerated', 'Pantry & Protein'].map((cat) => {
              const catItems = groceryItems.filter(item => item.category === cat);
              if (catItems.length === 0) return null;

              return (
                <div key={cat} className="mb-6">
                  <h3 className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-3 pb-1.5 border-b border-slate-250 dark:border-white/5">
                    {cat === 'Produce' ? '🥦 ' : cat === 'Dairy & Refrigerated' ? '🥛 ' : '🥫 '} {cat}
                  </h3>
                  
                  <div className="space-y-2.5">
                    {catItems.map((item) => (
                      <div key={item.id} className="group relative">
                        <div className={`glass-card p-3.5 rounded-xl border ${item.hasAlert ? 'border-red-500/20 bg-red-500/5 dark:bg-red-950/10' : ''} transition-all duration-300`}>
                          <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                              
                              <input 
                                type="checkbox"
                                checked={item.checked}
                                onChange={() => handleGroceryCheck(item.id)}
                                className="w-4 h-4 rounded border-slate-300 dark:border-slate-700 text-indigo-600 dark:text-indigo-500 focus:ring-indigo-500/30 bg-white dark:bg-slate-950"
                              />

                              <span className={`text-sm font-semibold ${item.checked ? 'line-through text-slate-400 dark:text-slate-400' : 'text-slate-800 dark:text-slate-200'}`}>
                                {item.name}
                              </span>

                              {item.activeSwap && (
                                <span className="text-[10px] font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20">
                                  Swapped
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-slate-700 dark:text-slate-300">
                                ₹{item.price.toFixed(2)}
                              </span>

                              {/* Swap Available indicator */}
                              {item.swapOptions.length > 0 && (
                                <div className="relative">
                                  <button
                                    onClick={() => setActiveSwapMenuId(activeSwapMenuId === item.id ? null : item.id)}
                                    className={`p-1 rounded-md border transition-all cursor-pointer ${
                                      item.activeSwap 
                                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400' 
                                        : 'bg-slate-100 dark:bg-slate-900 border-slate-250 dark:border-white/10 text-slate-500 dark:text-slate-400 hover:border-indigo-500/40 hover:text-indigo-500 dark:hover:text-indigo-400'
                                    }`}
                                    title="Toggles swap choices"
                                  >
                                    <RefreshCw className="w-3.5 h-3.5" />
                                  </button>

                                  {/* Custom Swap Dropdown Menu */}
                                  {activeSwapMenuId === item.id && (
                                    <div className="absolute right-0 mt-1 w-64 bg-white dark:bg-slate-950 border border-slate-250 dark:border-white/10 rounded-xl shadow-2xl z-20 overflow-hidden py-1 animate-in fade-in zoom-in-95 duration-100">
                                      <div className="px-3 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100 dark:border-white/5">
                                        Substitute Options
                                      </div>
                                      
                                      <button
                                        onClick={() => handleSwapItem(item.id, null)}
                                        className={`w-full text-left px-3 py-2 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-white/5 transition-colors flex justify-between items-center ${
                                          !item.activeSwap ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-300'
                                        }`}
                                      >
                                        <span>Original ({item.id === 'g-6' ? 'Tofu' : item.id === 'g-2' ? 'Spinach' : 'Feta'})</span>
                                        <span>₹{item.originalPrice}</span>
                                      </button>

                                      {item.swapOptions.map((opt, idx) => (
                                        <button
                                          key={idx}
                                          onClick={() => handleSwapItem(item.id, opt)}
                                          className={`w-full text-left px-3 py-2 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-white/5 transition-colors flex justify-between items-center ${
                                            item.activeSwap?.name === opt.name ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-300'
                                          }`}
                                        >
                                          <span>{opt.name}</span>
                                          <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                                            ₹{opt.price} (-₹{item.originalPrice - opt.price})
                                          </span>
                                        </button>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              )}

                              {/* Custom items deletion */}
                              {item.isCustom && (
                                <button 
                                  onClick={() => handleRemoveGroceryItem(item.id)}
                                  className="p-1 text-slate-400 hover:text-red-500 transition-colors"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Budget alert inline warning banner for Tofu */}
                          {item.hasAlert && !item.activeSwap && (
                            <div className="mt-2.5 p-2.5 bg-red-500/10 border border-red-500/20 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2 animate-in fade-in duration-200">
                              <span className="text-xs text-red-650 dark:text-red-400 font-semibold flex items-center gap-1.5">
                                <AlertTriangle className="w-3.5 h-3.5 text-red-500 dark:text-red-400 flex-shrink-0" />
                                [!] OVER BUDGET RISK
                              </span>
                              <button
                                onClick={() => handleSwapItem(item.id, item.swapOptions[0])}
                                className="px-2.5 py-1 bg-red-500/20 hover:bg-red-500/35 border border-red-500/30 text-red-600 dark:text-red-300 text-[10px] font-black tracking-tight rounded-md transition-all self-start sm:self-center cursor-pointer"
                              >
                                Swap for Canned Lentils (-₹240.00)
                              </button>
                            </div>
                          )}

                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}

          </div>

        </div>

        {/* Legend & Footer Controls bar */}
        <div className="bg-slate-50 dark:bg-slate-950/80 border-t border-slate-200 dark:border-white/10 px-6 py-5 sm:px-8 flex flex-col md:flex-row items-center justify-between gap-4 transition-colors duration-400">
          <div className="flex flex-wrap items-center gap-5 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Legend:</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-orange-500 shadow-[0_0_5px_rgba(249,115,22,0.6)]"></span> Cooked/Eaten</span>
            <span className="flex items-center gap-1.5"><input type="checkbox" checked disabled className="w-3 h-3 rounded" /> Checked</span>
            <span className="flex items-center gap-1.5"><span className="p-0.5 bg-slate-200 dark:bg-slate-900 border border-slate-300 dark:border-white/10 text-slate-600 dark:text-slate-300 rounded"><RefreshCw className="w-3 h-3" /></span> Swap Available</span>
            <span className="flex items-center gap-1.5 text-red-600 dark:text-red-400 font-bold"><AlertTriangle className="w-3 h-3" /> Budget Alert</span>
          </div>

          <button 
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-slate-200/50 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 text-slate-700 dark:text-slate-300 rounded-xl transition-all cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Dashboard
          </button>
        </div>

      </div>
    </div>
  );
}
