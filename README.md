# 🌳 Family Tree Visualizer

An interactive, AI-powered family tree visualization app built with React and ReactFlow. Create, explore, and understand your family relationships with intelligent insights.

![Version](https://img.shields.io/badge/version-6.0-blue) ![React](https://img.shields.io/badge/React-18.3-61dafb) ![License](https://img.shields.io/badge/license-MIT-green)

## ✨ Features

### 🎨 Visual Family Tree
- **Interactive Canvas** - Pan, zoom, and explore your family tree with smooth animations
- **Custom Node Types** - Individual persons and couple nodes with rich details
- **Gender Color Coding** - Blue for male, pink for female, purple for other
- **Deceased Styling** - Greyscale overlay for deceased members
- **Medical Indicators** - Visual badges for health conditions
- **Marriage Edges** - Animated connection lines for couples

### 🤖 AI-Powered Intelligence
- **Smart Relationship Detection** - Ask "How is Alice related to Bob?" and get natural language answers
- **AI Chatbot Assistant** - Ask questions about your family tree in plain English
- **Google Gemini Integration** - Powered by advanced AI for accurate relationship analysis
- **Conversational Interface** - Natural language understanding of family relationships

### 🔍 Advanced Search & Navigation
- **Relationship Finder** - Discover how any two people are connected with BFS pathfinding
- **3-Layer POV View** - Single-click any person to see their immediate family context (grandparents → parents → person → children → grandchildren)
- **Ctrl+Click Path Tracing** - Build relationship paths by Ctrl+clicking through ancestors/descendants
- **Search Functionality** - Quickly find family members by name with highlighting
- **Mini-Map** - Bird's eye view for large family trees

### 👥 Person & Couple Management
- **Add/Edit/Delete** - Full CRUD operations for family members
- **Couple Nodes** - Visual representation of married/partnered pairs
- **Rich Profile Data** - Track name, age, gender, medical conditions, notes, and deceased status
- **Parent-Child Relationships** - Easy linking between generations
- **Multiple Children** - Add unlimited children to any person or couple

### 💾 Data Management
- **Local Storage** - Your data stays private on your device with auto-save
- **Import/Export** - Save and share family trees as JSON files
- **Demo Data** - Preloaded sample family (Bob's family) for testing features
- **Data Privacy** - No cloud storage, complete control over your data

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ and npm
- Google Gemini API key (for AI features)

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/i-am-epic/FamilyTree.git
cd FamilyTree
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
```bash
# Copy the example env file
cp .env.example .env

# Edit .env and add your Google Gemini API key
VITE_GEMINI_API_KEY=your_api_key_here
```

4. **Start the development server**
```bash
npm run dev
```

5. **Open your browser**
Navigate to `http://localhost:5173`

## 🔑 Getting a Gemini API Key

1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the key and add it to your `.env` file

**Note:** The free tier includes generous limits for personal use.

## � How to Use

### Creating Your Family Tree

1. **Add Your First Person**
   - Click "Add Person" button (floating blue + button)
   - Fill in name, age, gender, and other details
   - Optionally select parents from existing family members
   - Click Save

2. **Add Family Members**
   - Add more people with parent relationships
   - Use "Add Child" button in person details to quickly add children

3. **Create Couples**
   - Click "Create Couple" button
   - Select two people who are partners
   - Couple nodes show both partners together with a heart icon

### Navigation & Views

- **Pan**: Click and drag the canvas background
- **Zoom**: Use mouse wheel or trackpad pinch
- **3-Layer View**: Single-click any person to focus on their immediate family (grandparents, parents, person, children, grandchildren)
- **Path Tracing**: Ctrl+click (Cmd+click on Mac) on multiple people to build relationship paths
- **Edit Person**: Double-click on any node to open edit modal
- **Re-center**: Click the target icon to return to graph center

### Finding Relationships

1. Click the "Find Relationship" button in the top panel
2. Select two people from the dropdowns
3. View the connection path with descriptive labels
4. Click "Ask AI" to get a natural language explanation (e.g., "Alice is Bob's maternal grandmother")

### AI Chatbot

1. Click the chat icon (💬) in the top panel
2. Ask questions like:
   - "Who is the oldest person?"
   - "Who has diabetes or heart disease?"
   - "Tell me about Bob's children"
   - "How many generations are in the tree?"
   - "What is the relationship between Alice and Charlie?"

The chatbot has access to all family members' names, ages, gender, deceased status, health conditions, notes, and all parent-child relationships.

## 🛠️ Technology Stack

- **React 18.3** - UI framework
- **ReactFlow 11.11** - Interactive graph visualization
- **Google Gemini AI** - Natural language processing and relationship analysis
- **Framer Motion 11.3** - Smooth animations and transitions
- **Tailwind CSS 3.4** - Utility-first styling
- **Vite** - Lightning-fast build tool
- **Lucide React** - Beautiful icon library

## 📁 Project Structure

```
FamilyTree/
├── src/
│   ├── FamilyTree.jsx       # Main component (2900+ lines)
│   ├── main.jsx              # Entry point
│   └── index.css             # Global styles
├── .env.example              # Environment variables template
├── .gitignore                # Git ignore rules
├── package.json              # Dependencies
├── vite.config.js            # Vite configuration
├── tailwind.config.js        # Tailwind configuration
├── postcss.config.js         # PostCSS configuration
└── README.md                 # This file
```

## � Key Features Explained

### Click Behaviors

| Action | On Person Node | On Couple Node |
|--------|---------------|----------------|
| **Single Click** | Show 3-layer POV | Show couple's 3-layer POV |
| **Double Click** | Edit person | Edit couple details |
| **Ctrl+Click** | Add to path trace | Add couple to path trace |

### 3-Layer POV View
Shows family context in five layers:
1. **Grandparents** (if any)
2. **Parents**
3. **Focus Person** (the clicked person)
4. **Children**
5. **Grandchildren** (if any)

All other nodes are hidden to focus on immediate family context.

### Path Tracing (Ctrl+Click)
- Build custom paths through your family tree
- Ctrl+click on ancestors to trace upward
- Ctrl+click on descendants to trace downward
- Shows only the clicked nodes and their connecting edges
- Clear path with "Clear Path" button in top panel

### AI Relationship Detection
Uses Google Gemini AI to:
- Analyze the path between two people
- Consider genders of intermediate nodes
- Generate natural language descriptions
- Handle complex relationships (great-aunt, second cousin, etc.)

Example: "Nikhil -[child of]-> Veeresha -[parent of]-> Tejas" → "Tejas is Nikhil's brother"

## � Privacy & Data

- ✅ All data stored locally in browser localStorage
- ✅ No data sent to servers (except AI queries for relationship detection)
- ✅ AI queries only send minimal relationship path data and anonymized family context
- ✅ Export your data anytime as JSON
- ✅ No tracking, analytics, or third-party services
- ✅ Complete control over your family information

## �🚀 Build for Production

```bash
npm run build
```

Output will be in the `dist/` folder. Deploy to:
- Vercel
- Netlify
- GitHub Pages
- Any static hosting service

## 🎨 Customization

### Changing Gender Colors
Edit the `GENDER_COLORS` constant in `FamilyTree.jsx`:
```javascript
const GENDER_COLORS = {
  male: { bg: '#1e3a8a', border: '#3b82f6', text: '#93c5fd' },
  female: { bg: '#831843', border: '#ec4899', text: '#f9a8d4' },
  other: { bg: '#581c87', border: '#a855f7', text: '#d8b4fe' }
};
```

### Adding Custom Fields
Modify the person data structure to include additional fields like birthdate, birthplace, occupation, etc.

## 🤝 Contributing

Contributions are welcome! Please feel free to:
- Report bugs
- Suggest features
- Submit pull requests
- Improve documentation

## 🐛 Known Issues & Limitations

- Large family trees (500+ people) may experience performance slowdown
- AI relationship detection requires internet connection and API key
- Mobile experience is functional but optimized for desktop
- Couple nodes must be created manually (not auto-detected from marriage edges)

## 🔮 Future Enhancements

- [ ] Family statistics dashboard
- [ ] Photo support for family members
- [ ] Timeline view of family history
- [ ] Print/PDF export with printable family tree
- [ ] Multi-user collaboration features
- [ ] DNA/ancestry integration
- [ ] Event tracking (births, marriages, deaths, etc.)
- [ ] Auto-layout improvements for large trees
- [ ] Mobile-responsive design improvements

## 💡 Tips & Tricks

1. **Use the demo data** to explore features before adding your real family
2. **Export regularly** to backup your family tree
3. **Use notes field** to add stories, memories, or important details
4. **Medical conditions** help track hereditary health patterns
5. **Path tracing** is great for exploring distant relatives
6. **3-layer view** helps understand immediate family context
7. **AI chatbot** can answer questions faster than manual searching

## 📝 License

MIT License - Feel free to use this project for personal or commercial purposes.

## 🙏 Acknowledgments

- Built with ❤️ using React and ReactFlow
- AI powered by Google Gemini
- Icons by Lucide React
- Animations by Framer Motion

## � Support

For issues, questions, or feature requests, please open an issue on GitHub.

---

**Version 6.0** - October 2025

*Built by passionate developers who believe family connections matter* 🌳
