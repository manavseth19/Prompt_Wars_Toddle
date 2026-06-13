# Smart Cooking To-Do List & Meal Planner Dashboard

A premium, highly interactive, and responsive Next.js React application that acts as a personalized meal planner and cooking to-do dashboard. It adapts dynamically based on user context constraints (e.g. Vegetarian, Budget, Protein Goals), features a dynamic protein progress tracker, calculates supermarket category costs, and incorporates an intelligent substitute swap engine.

---

## ✨ Features

1. **Context-Constraint Badges**:
   - Displays active daily constraints as pill-shaped badges at the top.
   - Allows users to add custom constraints dynamically and delete existing ones with a single click.

2. **Real-time Trackers Dashboard**:
   - **Protein Tracker**: Tracks total protein from meals marked eaten against the daily target (e.g. 150g). Animates progress dynamically and calculates the remaining amount.
   - **Budget Feasibility Tracker**: Computes grocery costs in real-time. If the total exceeds the budget limit (e.g. ₹2,000.00), the progress bar glows crimson and changes status to "Over Budget".

3. **Daily Meal Timeline**:
   - Chronological vertical timeline connecting breakfast, lunch, and dinner.
   - Marking a meal as "Eaten" automatically adds its protein count to the dashboard.
   - Displays required actions, pro tips, and lets users add custom cooking events.

4. **Smart Grocery List & Swap Engine**:
   - Categorizes ingredients into *Produce*, *Dairy*, and *Pantry & Protein*.
   - **Substitute Swap**: Let's users click the refresh button next to Spinach and Feta Cheese to select cheaper alternatives (e.g., Frozen Spinach, Local Paneer), instantly updating the budget.
   - **Over-Budget Risk Alert**: Detects high-cost ingredients (like Tofu) and triggers an inline alert banner. Users can click "Swap for Canned Lentils (-₹240.00)" to instantly replace it, clear the warning, reduce the budget cost, and dynamically update the Dinner recipe name!

5. **Presets & Controls**:
   - **High Protein Preset**: Automatically adjusts goals to 180g protein, updates context badges, and adds extra high-protein meals.
   - **Budget Optimizer Preset**: Instantly triggers all cheap swaps to minimize grocery cost.
   - **Reset Dashboard**: Restores the default ASCII mockup state with one click.
   - **Seamless Theme Switcher**: Toggle between premium light mode and dark mode.

---

## 🛠️ Technology Stack

- **Framework**: React 19 (Next.js 16 App Router)
- **Styling**: Tailwind CSS v4 (Vanilla HSL configuration, Glassmorphism, and hardware-accelerated transitions)
- **Icons**: Lucide React
- **Language**: TypeScript

---

## 🚀 Getting Started

Follow these steps to run the application locally on your machine:

### 1. Clone the Repository
```bash
git clone https://github.com/manavseth19/Prompt_Wars_Toddle.git
cd Prompt_Wars_Toddle
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Start the Development Server
```bash
npm run dev
```

The application will be served at **[http://localhost:3000](http://localhost:3000)**. Open this link in your browser to interact with the dashboard!

### 4. Build for Production
To build and check typescript compilation correctness:
```bash
npm run build
```

---

## 🎨 Design System

The app uses custom HSL variables configured in `src/app/globals.css` that cross-fade smoothly during theme toggling.
- **Dark Mode**: Obsidian background with deep navy grids, glowing orange/amber cooking highlights, indigo protein accents, and crimson warnings.
- **Light Mode**: Smooth slate-50/100 pastel background, high-contrast typography, and light frosted glass panels.
