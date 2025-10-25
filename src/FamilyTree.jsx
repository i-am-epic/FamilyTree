/**
 * FamilyTree - Interactive Family Tree Visualization Component
 * 
 * A professional, full-featured family tree application with:
 * - Visual graph with pan/zoom/drag
 * - Search and filter capabilities
 * - Person management (add/edit/attach)
 * - Relationship finder with LLM integration
 * - Dark theme with Apple-style UI
 * - localStorage persistence
 * - Export/Import functionality
 */

import React, { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import ReactFlow, {
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  MarkerType,
  Panel,
  Handle,
  Position,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Plus,
  X,
  Download,
  Upload,
  Target,
  ChevronRight,
  ChevronLeft,
  User,
  UserPlus,
  Heart,
  Activity,
  GitBranch,
  AlertCircle,
  Compass,
  Info,
  MessageSquare,
} from 'lucide-react';
import { GoogleGenAI } from '@google/genai';

// =============================================================================
// TYPES & CONSTANTS
// =============================================================================

const STORAGE_KEY = 'family-tree-data';
const VERSION_KEY = 'family-tree-version';
const CURRENT_VERSION = '6.0'; // Demo data + Death styling with color tint + New click behaviors (single=3-layer, double=edit, ctrl=path trace)

const GENDER_COLORS = {
  male: { bg: '#1e3a8a', border: '#3b82f6', text: '#93c5fd' },
  female: { bg: '#831843', border: '#ec4899', text: '#f9a8d4' },
  other: { bg: '#1f2937', border: '#6b7280', text: '#9ca3af' },
};

// =============================================================================
// INITIAL DATA - Demo Family Tree with Bob and multiple generations
// =============================================================================

const getInitialData = () => ({
  nodes: [
    // GENERATION 1: Great-Grandparents (Bob's grandparents)
    {
      id: 'couple-gg1',
      type: 'couple',
      position: { x: 100, y: 0 },
      data: {
        partners: [
          {
            id: 'george',
            label: 'George Smith',
            age: null,
            gender: 'male',
            notes: 'Great-grandfather',
            conditions: '',
            isDead: true,
            causeOfDeath: 'Natural causes',
          },
          {
            id: 'mary',
            label: 'Mary Smith',
            age: null,
            gender: 'female',
            notes: 'Great-grandmother',
            conditions: '',
            isDead: true,
            causeOfDeath: 'Natural causes',
          },
        ],
        coupleInfo: {
          marriageDate: '1940',
          notes: 'Bob\'s paternal great-grandparents',
        },
      },
    },
    {
      id: 'couple-gg2',
      type: 'couple',
      position: { x: 600, y: 0 },
      data: {
        partners: [
          {
            id: 'william',
            label: 'William Johnson',
            age: null,
            gender: 'male',
            notes: 'Great-grandfather',
            conditions: '',
            isDead: true,
            causeOfDeath: 'Heart disease',
          },
          {
            id: 'elizabeth',
            label: 'Elizabeth Johnson',
            age: null,
            gender: 'female',
            notes: 'Great-grandmother',
            conditions: '',
            isDead: true,
            causeOfDeath: 'Natural causes',
          },
        ],
        coupleInfo: {
          marriageDate: '1942',
          notes: 'Bob\'s maternal great-grandparents',
        },
      },
    },

    // GENERATION 2: Grandparents (Bob's parents' parents)
    {
      id: 'couple-g1',
      type: 'couple',
      position: { x: 100, y: 200 },
      data: {
        partners: [
          {
            id: 'john',
            label: 'John Smith',
            age: 85,
            gender: 'male',
            notes: 'Bob\'s grandfather',
            conditions: 'Diabetes',
            isDead: false,
            causeOfDeath: '',
          },
          {
            id: 'margaret',
            label: 'Margaret Smith',
            age: null,
            gender: 'female',
            notes: 'Bob\'s grandmother',
            conditions: '',
            isDead: true,
            causeOfDeath: 'Cancer',
          },
        ],
        coupleInfo: {
          marriageDate: '1960',
          notes: 'Bob\'s paternal grandparents',
        },
      },
    },
    {
      id: 'couple-g2',
      type: 'couple',
      position: { x: 600, y: 200 },
      data: {
        partners: [
          {
            id: 'robert-sr',
            label: 'Robert Brown Sr.',
            age: 82,
            gender: 'male',
            notes: 'Bob\'s grandfather',
            conditions: '',
            isDead: false,
            causeOfDeath: '',
          },
          {
            id: 'patricia',
            label: 'Patricia Brown',
            age: 80,
            gender: 'female',
            notes: 'Bob\'s grandmother',
            conditions: 'Arthritis',
            isDead: false,
            causeOfDeath: '',
          },
        ],
        coupleInfo: {
          marriageDate: '1962',
          notes: 'Bob\'s maternal grandparents',
        },
      },
    },

    // GENERATION 3: Parents
    {
      id: 'couple-parents',
      type: 'couple',
      position: { x: 350, y: 400 },
      data: {
        partners: [
          {
            id: 'james',
            label: 'James Smith',
            age: 58,
            gender: 'male',
            notes: 'Bob\'s father, Engineer',
            conditions: 'High blood pressure',
            isDead: false,
            causeOfDeath: '',
          },
          {
            id: 'linda',
            label: 'Linda Smith',
            age: 56,
            gender: 'female',
            notes: 'Bob\'s mother, Teacher',
            conditions: '',
            isDead: false,
            causeOfDeath: '',
          },
        ],
        coupleInfo: {
          marriageDate: '1985',
          notes: 'Bob\'s parents',
        },
      },
    },

    // GENERATION 4: Bob's generation (siblings)
    {
      id: 'bob-node',
      type: 'custom',
      position: { x: 200, y: 600 },
      data: {
        label: 'Bob Smith',
        age: 35,
        gender: 'male',
        notes: 'Software Engineer',
        conditions: '',
        keywords: 'engineer, developer, tech',
        isDead: false,
        causeOfDeath: '',
      },
    },
    {
      id: 'couple-bob',
      type: 'couple',
      position: { x: 500, y: 600 },
      data: {
        partners: [
          {
            id: 'sarah',
            label: 'Sarah Wilson',
            age: 33,
            gender: 'female',
            notes: 'Bob\'s sister, Doctor',
            conditions: '',
            keywords: 'doctor, medical',
            isDead: false,
            causeOfDeath: '',
          },
          {
            id: 'michael',
            label: 'Michael Davis',
            age: 35,
            gender: 'male',
            notes: 'Sarah\'s husband, Lawyer',
            conditions: '',
            keywords: 'lawyer, legal',
            isDead: false,
            causeOfDeath: '',
          },
        ],
        coupleInfo: {
          marriageDate: '2015',
          notes: 'Sarah and Michael',
        },
      },
    },

    // GENERATION 5: Bob's nephews/nieces
    {
      id: 'emma-node',
      type: 'custom',
      position: { x: 450, y: 800 },
      data: {
        label: 'Emma Davis',
        age: 7,
        gender: 'female',
        notes: 'Sarah\'s daughter',
        conditions: '',
        keywords: 'child, student',
        isDead: false,
        causeOfDeath: '',
      },
    },
    {
      id: 'oliver-node',
      type: 'custom',
      position: { x: 650, y: 800 },
      data: {
        label: 'Oliver Davis',
        age: 4,
        gender: 'male',
        notes: 'Sarah\'s son',
        conditions: '',
        keywords: 'child, toddler',
        isDead: false,
        causeOfDeath: '',
      },
    },
  ],
  edges: [
    // Great-grandparents to Grandparents
    { id: 'e-gg1-g1', source: 'couple-gg1', target: 'couple-g1', type: 'smoothstep', markerEnd: { type: MarkerType.ArrowClosed } },
    { id: 'e-gg2-g2', source: 'couple-gg2', target: 'couple-g2', type: 'smoothstep', markerEnd: { type: MarkerType.ArrowClosed } },

    // Grandparents to Parents
    { id: 'e-g1-parents', source: 'couple-g1', target: 'couple-parents', sourceHandle: 'person0-top', type: 'smoothstep', markerEnd: { type: MarkerType.ArrowClosed } },
    { id: 'e-g2-parents', source: 'couple-g2', target: 'couple-parents', sourceHandle: 'person1-top', type: 'smoothstep', markerEnd: { type: MarkerType.ArrowClosed } },

    // Parents to Children
    { id: 'e-parents-bob', source: 'couple-parents', target: 'bob-node', type: 'smoothstep', markerEnd: { type: MarkerType.ArrowClosed } },
    { id: 'e-parents-sarah', source: 'couple-parents', target: 'couple-bob', sourceHandle: 'person0-top', type: 'smoothstep', markerEnd: { type: MarkerType.ArrowClosed } },

    // Sarah & Michael to their children
    { id: 'e-couple-emma', source: 'couple-bob', target: 'emma-node', type: 'smoothstep', markerEnd: { type: MarkerType.ArrowClosed } },
    { id: 'e-couple-oliver', source: 'couple-bob', target: 'oliver-node', type: 'smoothstep', markerEnd: { type: MarkerType.ArrowClosed } },
  ],
});

// =============================================================================
// CUSTOM NODE COMPONENT
// =============================================================================

const CustomNode = ({ data, selected }) => {
  const colors = GENDER_COLORS[data.gender] || GENDER_COLORS.other;
  const hasConditions = data.conditions && data.conditions.trim().length > 0;
  const selectedForCouple = data.selectedForCouple || false;

  return (
    <>
      {/* Connection Handles - Top only for individual nodes */}
      <Handle
        type="target"
        position={Position.Top}
        style={{
          background: '#60a5fa',
          width: 16,
          height: 16,
          border: '3px solid white',
          zIndex: 1000,
          cursor: 'crosshair'
        }}
      />

      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        whileHover={{ scale: 1.05 }}
        className={`relative px-6 py-4 rounded-2xl border-2 shadow-apple transition-all cursor-pointer min-w-[160px]
          ${selected ? 'ring-2 ring-accent-blue ring-offset-2 ring-offset-near-black' : ''}
          ${data.highlighted ? 'ring-2 ring-yellow-400 ring-offset-2 ring-offset-near-black' : ''}
          ${selectedForCouple ? 'ring-4 ring-pink-500 ring-offset-2 ring-offset-near-black' : ''}
        `}
        style={{
          backgroundColor: colors.bg,
          borderColor: selected || data.highlighted || selectedForCouple ? colors.border : '#2a2a2a',
          opacity: data.isDead ? 0.6 : 1,
          filter: data.isDead ? 'saturate(0.3)' : 'none',
        }}
      >
        {/* Selected for Couple Badge */}
        {selectedForCouple && (
          <div className="absolute -top-2 -left-2 bg-pink-500 rounded-full p-1">
            <Heart size={14} className="text-white fill-white" />
          </div>
        )}

        {/* Disease Badge */}
        {hasConditions && (
          <div className="absolute -top-2 -right-2 bg-red-500 rounded-full p-1">
            <AlertCircle size={12} className="text-white" />
          </div>
        )}

        {/* Name */}
        <div className="font-semibold text-white text-base mb-1">{data.label}</div>

        {/* Age & Gender */}
        <div className="flex items-center gap-2 text-xs" style={{ color: colors.text }}>
          {data.age && <span>{data.age} yrs</span>}
          <span>•</span>
          <span className="capitalize">{data.gender}</span>
        </div>

        {/* Quick Notes Preview */}
        {data.notes && (
          <div className="text-xs text-gray-400 mt-1 truncate">{data.notes}</div>
        )}
      </motion.div>
    </>
  );
};

// =============================================================================
// COUPLE NODE COMPONENT - Supports polygamy: multiple partners in one group
// Can have 1 male + multiple females, or 1 female + multiple males, etc.
// Each person is individually clickable, hearts separate them
// Multiple bottom handles for each parent-pair combination
// =============================================================================

const CoupleNode = ({ data, selected, id }) => {
  const [lastClickTime, setLastClickTime] = React.useState(0);

  // data.partners is an array of person objects
  const partners = data.partners || [data.person1, data.person2]; // Backward compatibility

  // Calculate parent pairs (for bottom handles)
  // Each pair represents a potential parent combination (e.g., male + female)
  const getParentPairs = () => {
    const pairs = [];
    const males = partners.filter(p => p.gender === 'male');
    const females = partners.filter(p => p.gender === 'female');

    // Generate all male-female combinations
    males.forEach(male => {
      females.forEach(female => {
        pairs.push({
          male: male.label,
          female: female.label,
          id: `${male.id}-${female.id}`
        });
      });
    });

    return pairs;
  };

  const parentPairs = getParentPairs();

  // Event dispatcher for custom click events with double-click detection
  const handlePersonClick = (index, person) => (e) => {
    e.stopPropagation();

    const currentTime = new Date().getTime();
    const timeDiff = currentTime - lastClickTime;

    if (timeDiff < 300) {
      // Double-click: Edit person
      const event = new CustomEvent('couple-person-click', {
        detail: { nodeId: id, personIndex: index, person: `person${index}`, data: person }
      });
      window.dispatchEvent(event);
    } else {
      // Single click: Show 3-layer POV
      const event = new CustomEvent('couple-single-click', {
        detail: { nodeId: id }
      });
      window.dispatchEvent(event);
    }

    setLastClickTime(currentTime);
  };

  const handleCoupleClick = (e) => {
    e.stopPropagation();

    const currentTime = new Date().getTime();
    const timeDiff = currentTime - lastClickTime;

    if (timeDiff < 300) {
      // Double-click: Edit couple info
      const event = new CustomEvent('couple-info-click', {
        detail: { nodeId: id, coupleData: data }
      });
      window.dispatchEvent(event);
    } else {
      // Single click: Show 3-layer POV
      const event = new CustomEvent('couple-single-click', {
        detail: { nodeId: id }
      });
      window.dispatchEvent(event);
    }

    setLastClickTime(currentTime);
  };

  return (
    <>
      {/* Connection Handles - Top handles for each partner's parents */}
      {partners.map((partner, index) => {
        const leftPosition = ((index + 1) / (partners.length + 1)) * 100;
        return (
          <Handle
            key={`top-${index}`}
            id={`person${index}-top`}
            type="target"
            position={Position.Top}
            title={`Parents of ${partner.label}`}
            style={{
              background: '#60a5fa',
              width: 16,
              height: 16,
              border: '3px solid white',
              left: `${leftPosition}%`,
              transform: 'translateX(-50%)',
              zIndex: 1000,
              cursor: 'crosshair'
            }}
          />
        );
      })}

      {/* Connection Handles - Bottom only for couple nodes */}
      {/* Bottom handles - One for each parent pair combination */}
      {parentPairs.length > 0 ? (
        parentPairs.map((pair, index) => {
          const leftPosition = ((index + 1) / (parentPairs.length + 1)) * 100;
          return (
            <Handle
              key={`bottom-${pair.id}`}
              id={`pair-${pair.id}`}
              type="source"
              position={Position.Bottom}
              title={`Children of ${pair.male} & ${pair.female}`}
              style={{
                background: '#a855f7', // Purple for pair handles
                width: 18,
                height: 18,
                border: '3px solid white',
                left: `${leftPosition}%`,
                transform: 'translateX(-50%)',
                zIndex: 1000,
                cursor: 'crosshair'
              }}
            />
          );
        })
      ) : (
        // Fallback: single bottom handle if no pairs
        <Handle
          id="bottom"
          type="source"
          position={Position.Bottom}
          style={{
            background: '#60a5fa',
            width: 18,
            height: 18,
            border: '3px solid white',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 1000,
            cursor: 'crosshair'
          }}
        />
      )}

      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        whileHover={{ scale: 1.02 }}
        className={`relative rounded-3xl border-2 shadow-apple transition-all
          ${selected ? 'ring-2 ring-pink-500 ring-offset-2 ring-offset-near-black' : ''}
          ${data.highlighted ? 'ring-2 ring-yellow-400 ring-offset-2 ring-offset-near-black' : ''}
        `}
        style={{
          backgroundColor: '#1a1a1a',
          borderColor: selected ? '#f472b6' : '#2a2a2a',
          borderWidth: '3px',
        }}
      >
        <div className="flex items-stretch">
          {partners.map((partner, index) => {
            const colors = GENDER_COLORS[partner.gender] || GENDER_COLORS.other;
            const hasConditions = partner.conditions && partner.conditions.trim().length > 0;
            const isFirst = index === 0;
            const isLast = index === partners.length - 1;

            return (
              <React.Fragment key={index}>
                {/* Person - CLICKABLE */}
                <div
                  onClick={handlePersonClick(index, partner)}
                  className={`relative px-5 py-4 flex-1 min-w-[140px] cursor-pointer hover:brightness-110 transition-all
                    ${isFirst ? 'rounded-l-3xl' : ''} 
                    ${isLast ? 'rounded-r-3xl' : ''}
                  `}
                  style={{
                    backgroundColor: colors.bg,
                    opacity: partner.isDead ? 0.6 : 1,
                    filter: partner.isDead ? 'saturate(0.3)' : 'none',
                  }}
                >
                  {hasConditions && (
                    <div className={`absolute -top-2 bg-red-500 rounded-full p-1 ${isFirst ? '-left-2' : isLast ? '-right-2' : 'left-1/2 -translate-x-1/2'}`}>
                      <AlertCircle size={12} className="text-white" />
                    </div>
                  )}
                  <div className="font-semibold text-white text-base mb-1">{partner.label}</div>
                  <div className="flex items-center gap-2 text-xs" style={{ color: colors.text }}>
                    {partner.age && <span>{partner.age} yrs</span>}
                    <span>•</span>
                    <span className="capitalize">{partner.gender}</span>
                  </div>
                  {partner.notes && (
                    <div className="text-xs text-gray-400 mt-1 truncate">{partner.notes}</div>
                  )}
                </div>

                {/* Pink Heart Separator - CLICKABLE for couple info (except after last person) */}
                {!isLast && (
                  <div
                    onClick={handleCoupleClick}
                    className="flex items-center justify-center px-3 bg-gradient-to-b from-pink-600/20 to-pink-500/20 cursor-pointer hover:from-pink-500/30 hover:to-pink-400/30 transition-all"
                    title="Click for couple/group info"
                  >
                    <Heart size={20} className="text-pink-400 fill-pink-400" />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </motion.div>
    </>
  );
};

const nodeTypes = {
  custom: CustomNode,
  couple: CoupleNode,
};

// =============================================================================
// MODAL COMPONENTS
// =============================================================================

const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-card-bg border border-card-border rounded-3xl shadow-apple max-w-2xl w-full max-h-[90vh] overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-card-border">
            <h2 className="text-2xl font-semibold text-white">{title}</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/10 rounded-xl transition-colors"
            >
              <X size={24} className="text-gray-400" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto max-h-[calc(90vh-88px)]">{children}</div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

// =============================================================================
// MAIN COMPONENT
// =============================================================================

const FamilyTree = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [reactFlowInstance, setReactFlowInstance] = useState(null);
  const [focusedNodeId, setFocusedNodeId] = useState(null); // For 3-degree filtering

  // UI State
  const [sidePanelOpen, setSidePanelOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterKeyword, setFilterKeyword] = useState('');
  const [selectedNode, setSelectedNode] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showNodeModal, setShowNodeModal] = useState(false);
  const [showRelationModal, setShowRelationModal] = useState(false);
  const [showGraphExplorer, setShowGraphExplorer] = useState(false);
  const [showChatbot, setShowChatbot] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [editingNode, setEditingNode] = useState(false); // Edit mode for node modal
  const [nodeEditData, setNodeEditData] = useState({}); // Edit form data for node

  // Couple-specific modals
  const [showCouplePersonModal, setShowCouplePersonModal] = useState(false);
  const [showCoupleInfoModal, setShowCoupleInfoModal] = useState(false);
  const [selectedCouplePerson, setSelectedCouplePerson] = useState(null); // { nodeId, person, data }
  const [selectedCoupleInfo, setSelectedCoupleInfo] = useState(null); // { nodeId, coupleData }
  const [coupleEditData, setCoupleEditData] = useState({}); // Edit data for couple info
  const [couplePersonEditData, setCouplePersonEditData] = useState({}); // Edit data for couple person

  // Create Couple feature
  const [createCoupleMode, setCreateCoupleMode] = useState(false);
  const [selectedForCouple, setSelectedForCouple] = useState([]); // Array of 2 node IDs

  // Form State
  const [formData, setFormData] = useState({
    label: '',
    age: '',
    gender: 'male',
    notes: '',
    conditions: '',
    marriageNote: '',
    keywords: '', // Comma-separated tags for search
    isDead: false,
    causeOfDeath: '',
    mother: '',
    father: '',
  });

  // Relation Finder State
  const [relationFrom, setRelationFrom] = useState('');
  const [relationTo, setRelationTo] = useState('');
  const [relationPath, setRelationPath] = useState(null);
  const [relationDescription, setRelationDescription] = useState('');

  // Path tracing state for Ctrl+Click
  const [pathTracedNodes, setPathTracedNodes] = useState(new Set());
  const [lastClickTime, setLastClickTime] = useState(0);

  const fileInputRef = useRef(null);

  // =============================================================================
  // DEBUG - Log edges whenever they change
  // =============================================================================

  useEffect(() => {
    console.log('🔍 EDGES STATE CHANGED:', edges.length, 'edges');
    console.log('📊 Edge details:', edges.map(e => ({ id: e.id, source: e.source, target: e.target, style: e.style })));
  }, [edges]);

  useEffect(() => {
    console.log('🎯 NODES STATE CHANGED:', nodes.length, 'nodes');
  }, [nodes]);

  // =============================================================================
  // COUPLE NODE CLICK LISTENERS
  // =============================================================================

  useEffect(() => {
    const handleCouplePersonClick = (e) => {
      const { nodeId, person, data, personIndex } = e.detail;
      setSelectedCouplePerson({ nodeId, person, data, personIndex });
      setCouplePersonEditData({
        label: data.label,
        age: data.age || '',
        gender: data.gender,
        notes: data.notes || '',
        conditions: data.conditions || '',
        isDead: data.isDead || false,
        causeOfDeath: data.causeOfDeath || '',
      });
      setShowCouplePersonModal(true);
      setFocusedNodeId(nodeId); // Apply 3-degree filter
    };

    const handleCoupleInfoClick = (e) => {
      const { nodeId, coupleData } = e.detail;
      setSelectedCoupleInfo({ nodeId, coupleData });
      setCoupleEditData({
        marriageDate: coupleData.coupleInfo?.marriageDate || '',
        notes: coupleData.coupleInfo?.notes || '',
      });
      setShowCoupleInfoModal(true);
    };

    const handleCoupleSingleClick = (e) => {
      const { nodeId } = e.detail;
      setFocusedNodeId(nodeId); // Apply 3-layer POV filter
      setPathTracedNodes(new Set()); // Clear path trace mode
    };

    window.addEventListener('couple-person-click', handleCouplePersonClick);
    window.addEventListener('couple-info-click', handleCoupleInfoClick);
    window.addEventListener('couple-single-click', handleCoupleSingleClick);

    return () => {
      window.removeEventListener('couple-person-click', handleCouplePersonClick);
      window.removeEventListener('couple-info-click', handleCoupleInfoClick);
      window.removeEventListener('couple-single-click', handleCoupleSingleClick);
    };
  }, []);

  // =============================================================================
  // PERSISTENCE - Load from localStorage on mount
  // =============================================================================

  useEffect(() => {
    const savedVersion = localStorage.getItem(VERSION_KEY);
    const saved = localStorage.getItem(STORAGE_KEY);

    // Force reload if version mismatch or no edges in saved data
    if (savedVersion !== CURRENT_VERSION || !saved) {
      console.log('Version mismatch or no saved data - loading fresh data');
      localStorage.setItem(VERSION_KEY, CURRENT_VERSION);
      const initial = getInitialData();
      setNodes(initial.nodes);
      setEdges(initial.edges);
      console.log('✅ Loaded initial data with', initial.edges.length, 'edges');
      return;
    }

    if (saved) {
      try {
        const { nodes: savedNodes, edges: savedEdges } = JSON.parse(saved);

        // Validate that edges exist
        if (!savedEdges || savedEdges.length === 0) {
          console.log('⚠️ No edges in saved data - loading fresh data');
          const initial = getInitialData();
          setNodes(initial.nodes);
          setEdges(initial.edges);
          console.log('✅ Loaded initial data with', initial.edges.length, 'edges');
        } else {
          console.log('✅ Loaded from localStorage:', { nodes: savedNodes.length, edges: savedEdges.length });
          setNodes(savedNodes);
          setEdges(savedEdges);
        }
      } catch (err) {
        console.error('❌ Failed to load saved data:', err);
        const initial = getInitialData();
        setNodes(initial.nodes);
        setEdges(initial.edges);
        console.log('✅ Loaded initial data with', initial.edges.length, 'edges');
      }
    }
  }, [setNodes, setEdges]);

  // =============================================================================
  // PERSISTENCE - Save to localStorage on changes
  // =============================================================================

  useEffect(() => {
    if (nodes.length > 0 && edges.length > 0) {
      const dataToSave = { nodes, edges };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
      console.log('💾 SAVED to localStorage:', edges.length, 'edges');
    }
  }, [nodes, edges]);

  // =============================================================================
  // SEARCH & FILTER
  // =============================================================================

  useEffect(() => {
    if (searchQuery.trim() || filterKeyword.trim()) {
      const query = (searchQuery || filterKeyword).toLowerCase();
      setNodes((nds) =>
        nds.map((node) => {
          const matches =
            node.data.label.toLowerCase().includes(query) ||
            node.data.notes?.toLowerCase().includes(query) ||
            node.data.conditions?.toLowerCase().includes(query);
          return {
            ...node,
            data: { ...node.data, highlighted: matches },
          };
        })
      );
    } else {
      setNodes((nds) =>
        nds.map((node) => ({
          ...node,
          data: { ...node.data, highlighted: false },
        }))
      );
    }
  }, [searchQuery, filterKeyword, setNodes]);

  // =============================================================================
  // 3-DEGREE RELATION FILTERING
  // =============================================================================

  // Calculate nodes within 3 degrees of separation from focused node
  const getNodesWithinDegrees = useCallback((focusId, maxDegree = 3) => {
    if (!focusId) return null;

    const visited = new Set();
    const degrees = new Map(); // nodeId -> degree from focus
    const queue = [{ id: focusId, degree: 0 }];

    degrees.set(focusId, 0);

    while (queue.length > 0) {
      const { id, degree } = queue.shift();

      if (visited.has(id) || degree > maxDegree) continue;
      visited.add(id);

      // Find all connected nodes (both directions)
      edges.forEach(edge => {
        let neighborId = null;
        if (edge.source === id) neighborId = edge.target;
        else if (edge.target === id) neighborId = edge.source;

        if (neighborId && !visited.has(neighborId) && degree < maxDegree) {
          if (!degrees.has(neighborId) || degrees.get(neighborId) > degree + 1) {
            degrees.set(neighborId, degree + 1);
            queue.push({ id: neighborId, degree: degree + 1 });
          }
        }
      });
    }

    return visited;
  }, [edges]);

  // Apply visibility filtering based on focused node OR path traced nodes
  useEffect(() => {
    if (focusedNodeId) {
      // Single click: Show 3-layer POV
      const visibleNodeIds = getNodesWithinDegrees(focusedNodeId, 3);

      setNodes((nds) =>
        nds.map((node) => ({
          ...node,
          hidden: !visibleNodeIds.has(node.id),
        }))
      );

      // Hide edges that connect to hidden nodes
      setEdges((eds) =>
        eds.map((edge) => ({
          ...edge,
          hidden: !visibleNodeIds.has(edge.source) || !visibleNodeIds.has(edge.target),
        }))
      );
    } else if (pathTracedNodes.size > 0) {
      // Ctrl+Click path tracing: Show accumulated nodes
      setNodes((nds) =>
        nds.map((node) => ({
          ...node,
          hidden: !pathTracedNodes.has(node.id),
        }))
      );

      // Hide edges that connect to hidden nodes
      setEdges((eds) =>
        eds.map((edge) => ({
          ...edge,
          hidden: !pathTracedNodes.has(edge.source) || !pathTracedNodes.has(edge.target),
        }))
      );
    } else {
      // Show all nodes when no focus
      setNodes((nds) => nds.map((node) => ({ ...node, hidden: false })));
      setEdges((eds) => eds.map((edge) => ({ ...edge, hidden: false })));
    }
  }, [focusedNodeId, pathTracedNodes, getNodesWithinDegrees, setNodes, setEdges]);

  // Highlight nodes selected for couple creation
  useEffect(() => {
    setNodes((nds) =>
      nds.map((node) => ({
        ...node,
        data: {
          ...node.data,
          selectedForCouple: selectedForCouple.includes(node.id),
        },
      }))
    );
  }, [selectedForCouple, setNodes]);

  // =============================================================================
  // HANDLERS
  // =============================================================================

  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge({
      ...params,
      type: 'default',
      animated: false,
      style: { stroke: '#60a5fa', strokeWidth: 4 },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#60a5fa', width: 20, height: 20 },
    }, eds)),
    [setEdges]
  );

  // =============================================================================
  // CREATE COUPLE - Node selection handler (must be defined before onNodeClick)
  // Supports polygamy: can select 2+ people to form a group
  // =============================================================================

  const handleNodeClickForCouple = useCallback((nodeId) => {
    const node = nodes.find(n => n.id === nodeId);
    if (!node || node.type === 'couple') return; // Can't select couple nodes

    setSelectedForCouple(prev => {
      if (prev.includes(nodeId)) {
        // Deselect
        return prev.filter(id => id !== nodeId);
      } else {
        // Add to selection (no limit - supports polygamy)
        return [...prev, nodeId];
      }
    });
  }, [nodes]);

  const handleCreateCoupleToggle = () => {
    setCreateCoupleMode(!createCoupleMode);
    setSelectedForCouple([]);
  };

  const handleCreateCouple = useCallback(() => {
    if (selectedForCouple.length < 2) return; // Need at least 2 people

    const selectedNodes = selectedForCouple.map(id => nodes.find(n => n.id === id)).filter(Boolean);
    if (selectedNodes.length < 2) return;

    // Create new couple/group node
    const coupleId = `couple-${Date.now()}`;

    // Calculate average position
    const avgX = selectedNodes.reduce((sum, n) => sum + n.position.x, 0) / selectedNodes.length;
    const avgY = selectedNodes.reduce((sum, n) => sum + n.position.y, 0) / selectedNodes.length;

    // Build partners array
    const partners = selectedNodes.map(node => ({
      id: node.id,
      label: node.data.label,
      age: node.data.age,
      gender: node.data.gender,
      notes: node.data.notes || '',
      conditions: node.data.conditions || '',
      parents: node.data.parents || [],
    }));

    const newCoupleNode = {
      id: coupleId,
      type: 'couple',
      position: { x: avgX, y: avgY },
      data: {
        partners, // Array of all partners
        // Backward compatibility
        person1: partners[0],
        person2: partners[1] || partners[0],
        coupleInfo: {
          marriageDate: '',
          notes: `Group: ${partners.map(p => p.label).join(', ')}`,
        },
      },
    };

    // Update edges - replace old node IDs with couple ID
    const updatedEdges = edges.map(edge => {
      let newEdge = { ...edge };
      if (selectedForCouple.includes(edge.source)) {
        newEdge.source = coupleId;
      }
      if (selectedForCouple.includes(edge.target)) {
        newEdge.target = coupleId;
      }
      return newEdge;
    });

    // Remove old nodes and add couple node
    setNodes(nds => [...nds.filter(n => !selectedForCouple.includes(n.id)), newCoupleNode]);
    setEdges(updatedEdges);

    // Reset
    setSelectedForCouple([]);
    setCreateCoupleMode(false);
  }, [selectedForCouple, nodes, edges, setNodes, setEdges]);

  // Add partner to existing couple/group
  const handleAddPartnerToCouple = useCallback((coupleNodeId, newPersonNodeId) => {
    const coupleNode = nodes.find(n => n.id === coupleNodeId && n.type === 'couple');
    const personNode = nodes.find(n => n.id === newPersonNodeId && n.type !== 'couple');

    if (!coupleNode || !personNode) return;

    const currentPartners = coupleNode.data.partners || [coupleNode.data.person1, coupleNode.data.person2];

    // Add new partner
    const newPartner = {
      id: personNode.id,
      label: personNode.data.label,
      age: personNode.data.age,
      gender: personNode.data.gender,
      notes: personNode.data.notes || '',
      conditions: personNode.data.conditions || '',
      parents: personNode.data.parents || [],
    };

    const updatedPartners = [...currentPartners, newPartner];

    // Update couple node
    const updatedCoupleNode = {
      ...coupleNode,
      data: {
        ...coupleNode.data,
        partners: updatedPartners,
        person1: updatedPartners[0],
        person2: updatedPartners[1] || updatedPartners[0],
        coupleInfo: {
          ...coupleNode.data.coupleInfo,
          notes: `Group: ${updatedPartners.map(p => p.label).join(', ')}`,
        },
      },
    };

    // Update edges - replace person node with couple node
    const updatedEdges = edges.map(edge => {
      let newEdge = { ...edge };
      if (edge.source === newPersonNodeId) {
        newEdge.source = coupleNodeId;
      }
      if (edge.target === newPersonNodeId) {
        newEdge.target = coupleNodeId;
      }
      return newEdge;
    });

    // Remove person node and update couple node
    setNodes(nds => nds.map(n => n.id === coupleNodeId ? updatedCoupleNode : n).filter(n => n.id !== newPersonNodeId));
    setEdges(updatedEdges);
  }, [nodes, edges, setNodes, setEdges]);

  const onNodeClick = useCallback((event, node) => {
    // If in create couple mode, handle selection
    if (createCoupleMode) {
      handleNodeClickForCouple(node.id);
      return;
    }

    const currentTime = Date.now();
    const isDoubleClick = currentTime - lastClickTime < 300;
    setLastClickTime(currentTime);

    // Ctrl+Click: Add to path trace (accumulative)
    if (event.ctrlKey || event.metaKey) {
      event.preventDefault();

      // Get 3-layer relatives of this node
      const get3LayerRelatives = (nodeId) => {
        const relatives = new Set([nodeId]);
        const visited = new Set();

        // Helper to traverse up/down the graph
        const traverse = (id, depth, direction) => {
          if (depth === 0 || visited.has(id)) return;
          visited.add(id);
          relatives.add(id);

          edges.forEach(edge => {
            if (direction === 'both' || direction === 'up') {
              if (edge.target === id && !visited.has(edge.source)) {
                traverse(edge.source, depth - 1, direction);
              }
            }
            if (direction === 'both' || direction === 'down') {
              if (edge.source === id && !visited.has(edge.target)) {
                traverse(edge.target, depth - 1, direction);
              }
            }
          });
        };

        traverse(nodeId, 3, 'both');
        return relatives;
      };

      const newRelatives = get3LayerRelatives(node.id);
      setPathTracedNodes(prev => new Set([...prev, ...newRelatives]));
      setFocusedNodeId(null); // Clear single focus
      return;
    }

    // Double Click: Open edit modal
    if (isDoubleClick) {
      setSelectedNode(node);
      setEditingNode(false);
      setNodeEditData({
        label: node.data.label || '',
        age: node.data.age || '',
        gender: node.data.gender || 'male',
        notes: node.data.notes || '',
        conditions: node.data.conditions || '',
        marriageNote: node.data.marriageNote || '',
        keywords: node.data.keywords || '',
        isDead: node.data.isDead || false,
        causeOfDeath: node.data.causeOfDeath || '',
      });
      setShowNodeModal(true);
      setPathTracedNodes(new Set()); // Clear path trace when opening modal
      return;
    }

    // Single Click: Show 3-layer POV (clear path trace, show only this node's 3 layers)
    setPathTracedNodes(new Set()); // Clear path trace
    setFocusedNodeId(node.id); // This triggers 3-degree filter
  }, [createCoupleMode, handleNodeClickForCouple, lastClickTime, edges]);

  const handleAddPerson = () => {
    if (!formData.label.trim()) return;

    const newNode = {
      id: String(Date.now()),
      type: 'custom',
      position: { x: Math.random() * 500 + 200, y: Math.random() * 300 + 200 },
      data: {
        label: formData.label,
        age: formData.age ? parseInt(formData.age) : null,
        gender: formData.gender,
        notes: formData.notes,
        conditions: formData.conditions,
        marriageNote: formData.marriageNote,
        keywords: formData.keywords,
        isDead: formData.isDead,
        causeOfDeath: formData.causeOfDeath,
      },
    };

    setNodes((nds) => [...nds, newNode]);

    // Add parent edges if specified
    const newEdges = [];
    if (formData.mother) {
      newEdges.push({
        id: `e${formData.mother}-${newNode.id}`,
        source: formData.mother,
        target: newNode.id,
        type: 'smoothstep',
        markerEnd: { type: MarkerType.ArrowClosed },
        label: 'parent',
      });
    }
    if (formData.father) {
      newEdges.push({
        id: `e${formData.father}-${newNode.id}`,
        source: formData.father,
        target: newNode.id,
        type: 'smoothstep',
        markerEnd: { type: MarkerType.ArrowClosed },
        label: 'parent',
      });
    }
    if (newEdges.length > 0) {
      setEdges((eds) => [...eds, ...newEdges]);
    }

    // Reset form
    setFormData({
      label: '',
      age: '',
      gender: 'male',
      notes: '',
      conditions: '',
      marriageNote: '',
      keywords: '',
      isDead: false,
      causeOfDeath: '',
      mother: '',
      father: '',
    });
    setShowAddModal(false);
  };

  const handleAddChild = () => {
    if (!selectedNode) return;

    const childId = String(Date.now());
    const newNode = {
      id: childId,
      type: 'custom',
      position: {
        x: selectedNode.position.x + Math.random() * 100 - 50,
        y: selectedNode.position.y + 150,
      },
      data: {
        label: 'New Child',
        age: null,
        gender: 'male',
        notes: `Child of ${selectedNode.data.label}`,
        conditions: '',
        marriageNote: '',
      },
    };

    setNodes((nds) => [...nds, newNode]);
    setEdges((eds) => [
      ...eds,
      {
        id: `e${selectedNode.id}-${childId}`,
        source: selectedNode.id,
        target: childId,
        type: 'default',
        animated: false,
        style: { stroke: '#60a5fa', strokeWidth: 4 },
        markerEnd: { type: MarkerType.ArrowClosed, color: '#60a5fa', width: 20, height: 20 },
      },
    ]);
    setShowNodeModal(false);
  };

  const handleAddChildFromCouple = (coupleNodeId, couplePosition) => {
    const childId = String(Date.now());
    const newNode = {
      id: childId,
      type: 'custom',
      position: {
        x: couplePosition.x + Math.random() * 100 - 50,
        y: couplePosition.y + 150,
      },
      data: {
        label: 'New Child',
        age: null,
        gender: 'male',
        notes: 'Child of couple',
        conditions: '',
        marriageNote: '',
      },
    };

    setNodes((nds) => [...nds, newNode]);
    setEdges((eds) => [
      ...eds,
      {
        id: `e${coupleNodeId}-${childId}`,
        source: coupleNodeId,
        target: childId,
        type: 'default',
        animated: false,
        style: { stroke: '#60a5fa', strokeWidth: 4 },
        markerEnd: { type: MarkerType.ArrowClosed, color: '#60a5fa', width: 20, height: 20 },
      },
    ]);
    setShowCoupleInfoModal(false);
  };

  const handleSaveNodeEdit = () => {
    if (!selectedNode || !nodeEditData.label.trim()) return;

    setNodes((nds) =>
      nds.map((node) =>
        node.id === selectedNode.id
          ? {
            ...node,
            data: {
              ...node.data,
              label: nodeEditData.label,
              age: nodeEditData.age ? parseInt(nodeEditData.age) : null,
              gender: nodeEditData.gender,
              notes: nodeEditData.notes,
              conditions: nodeEditData.conditions,
              marriageNote: nodeEditData.marriageNote,
              keywords: nodeEditData.keywords,
              isDead: nodeEditData.isDead,
              causeOfDeath: nodeEditData.causeOfDeath,
            },
          }
          : node
      )
    );

    setShowNodeModal(false);
    setEditingNode(false);
    setSelectedNode(null);
  };

  const handleCenterNode = () => {
    if (!selectedNode || !reactFlowInstance) return;
    reactFlowInstance.setCenter(selectedNode.position.x, selectedNode.position.y, {
      zoom: 1.2,
      duration: 800,
    });
  };

  const handleRecenter = () => {
    if (nodes.length === 0) return;
    const avgX = nodes.reduce((sum, n) => sum + n.position.x, 0) / nodes.length;
    const avgY = nodes.reduce((sum, n) => sum + n.position.y, 0) / nodes.length;
    reactFlowInstance.setCenter(avgX, avgY, { zoom: 1, duration: 800 });
  };

  // Save couple info (marriage date, notes)
  const handleSaveCoupleInfo = () => {
    if (!selectedCoupleInfo) return;

    setNodes((nds) =>
      nds.map((node) =>
        node.id === selectedCoupleInfo.nodeId && node.type === 'couple'
          ? {
            ...node,
            data: {
              ...node.data,
              coupleInfo: {
                ...node.data.coupleInfo,
                marriageDate: coupleEditData.marriageDate || '',
                notes: coupleEditData.notes || '',
              },
            },
          }
          : node
      )
    );

    setShowCoupleInfoModal(false);
  };

  // Save couple person data
  const handleSaveCouplePersonData = () => {
    if (!selectedCouplePerson || !couplePersonEditData.label?.trim()) return;

    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === selectedCouplePerson.nodeId && node.type === 'couple') {
          const partners = node.data.partners || [node.data.person1, node.data.person2];
          const updatedPartners = partners.map((partner, idx) => {
            // Match by index from personIndex in selectedCouplePerson
            if (idx === selectedCouplePerson.personIndex) {
              return {
                ...partner,
                label: couplePersonEditData.label,
                age: couplePersonEditData.age ? parseInt(couplePersonEditData.age) : null,
                gender: couplePersonEditData.gender,
                notes: couplePersonEditData.notes || '',
                conditions: couplePersonEditData.conditions || '',
                isDead: couplePersonEditData.isDead || false,
                causeOfDeath: couplePersonEditData.causeOfDeath || '',
              };
            }
            return partner;
          });

          return {
            ...node,
            data: {
              ...node.data,
              partners: updatedPartners,
              person1: updatedPartners[0],
              person2: updatedPartners[1] || updatedPartners[0],
            },
          };
        }
        return node;
      })
    );

    setShowCouplePersonModal(false);
  };

  // Handle edge click - prompt to delete connection
  const onEdgeClick = useCallback((event, edge) => {
    event.stopPropagation();

    // Find source and target node labels for better UX
    const sourceNode = nodes.find(n => n.id === edge.source);
    const targetNode = nodes.find(n => n.id === edge.target);

    const sourceName = sourceNode?.data.label || sourceNode?.data.partners?.[0]?.label || 'Unknown';
    const targetName = targetNode?.data.label || 'Unknown';

    const confirmed = window.confirm(
      `Delete connection?\n\nFrom: ${sourceName}\nTo: ${targetName}\n\nThis will remove the parent-child relationship.`
    );

    if (confirmed) {
      setEdges((eds) => eds.filter((e) => e.id !== edge.id));
    }
  }, [nodes, setEdges]);

  // =============================================================================
  // DELETE NODE
  // =============================================================================

  const handleDeleteNode = useCallback((nodeId) => {
    if (!window.confirm('Are you sure you want to delete this node? All connected edges will also be removed.')) {
      return;
    }

    // Remove node
    setNodes(nds => nds.filter(n => n.id !== nodeId));

    // Remove connected edges
    setEdges(eds => eds.filter(e => e.source !== nodeId && e.target !== nodeId));

    // Close modals
    setShowNodeModal(false);
    setShowCouplePersonModal(false);
    setShowCoupleInfoModal(false);
  }, [setNodes, setEdges]);

  const handleDeleteCouple = useCallback((coupleNodeId) => {
    if (!window.confirm('Are you sure you want to delete this couple? All connected edges will also be removed.')) {
      return;
    }

    // Remove couple node
    setNodes(nds => nds.filter(n => n.id !== coupleNodeId));

    // Remove connected edges
    setEdges(eds => eds.filter(e => e.source !== coupleNodeId && e.target !== coupleNodeId));

    // Close modals
    setShowCoupleInfoModal(false);
  }, [setNodes, setEdges]);

  const handleExport = () => {
    const data = { nodes, edges };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `family-tree-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        if (data.nodes && data.edges) {
          setNodes(data.nodes);
          setEdges(data.edges);
        }
      } catch (err) {
        alert('Invalid JSON file');
      }
    };
    reader.readAsText(file);
  };

  // =============================================================================
  // RELATIONSHIP FINDER with BFS
  // =============================================================================

  const findRelationship = () => {
    if (!relationFrom || !relationTo || relationFrom === relationTo) {
      alert('Please select two different people');
      return;
    }

    // Build adjacency list with parent-child relationships
    const graph = {};
    const edgeMap = {}; // Store edge info for relationship description

    nodes.forEach((n) => (graph[n.id] = []));
    edges.forEach((edge) => {
      if (!graph[edge.source]) graph[edge.source] = [];
      if (!graph[edge.target]) graph[edge.target] = [];

      // Store edge direction info
      edgeMap[`${edge.source}-${edge.target}`] = 'parent-of';
      edgeMap[`${edge.target}-${edge.source}`] = 'child-of';

      graph[edge.source].push(edge.target);
      graph[edge.target].push(edge.source);
    });

    // BFS to find shortest path
    const queue = [[relationFrom]];
    const visited = new Set([relationFrom]);

    while (queue.length > 0) {
      const path = queue.shift();
      const current = path[path.length - 1];

      if (current === relationTo) {
        // Found path - create descriptive path with gender info
        const descriptivePath = [];

        for (let i = 0; i < path.length; i++) {
          const currentId = path[i];
          const currentNode = nodes.find(n => n.id === currentId);

          // For couple nodes, get the partners' names
          let currentName;
          if (currentNode?.type === 'couple') {
            console.log('Couple node found:', currentId, 'Full data:', JSON.stringify(currentNode.data, null, 2));

            // Try to get partners array (with backward compatibility)
            const partners = currentNode?.data?.partners ||
              [currentNode?.data?.person1, currentNode?.data?.person2].filter(Boolean);

            if (partners && partners.length > 0) {
              // Join all partner names with " & "
              currentName = partners
                .map(p => p?.label || p?.name || 'Unknown')
                .filter(name => name !== 'Unknown')
                .join(' & ');
              console.log('Extracted names:', currentName);
            }

            // Fallback to label if we couldn't get partner names
            if (!currentName || currentName === '') {
              if (currentNode?.data?.label) {
                currentName = currentNode.data.label;
                console.log('Using label fallback:', currentName);
              } else {
                currentName = currentId;
                console.log('Using ID fallback:', currentName);
              }
            }
          } else {
            currentName = currentNode?.data.label || currentId;
          }

          // Add gender indicator for person nodes (not for couple nodes)
          let genderIndicator = '';
          if (currentNode?.type !== 'couple') {
            const gender = currentNode?.data.gender;
            genderIndicator = gender === 'male' ? '(M)' :
              gender === 'female' ? '(F)' : '';
          } descriptivePath.push(`${currentName}${genderIndicator}`);

          // Add relationship description between nodes
          if (i < path.length - 1) {
            const nextId = path[i + 1];
            const edgeKey = `${currentId}-${nextId}`;
            const relationship = edgeMap[edgeKey];

            if (relationship === 'parent-of') {
              descriptivePath.push('-[parent of]->');
            } else if (relationship === 'child-of') {
              descriptivePath.push('-[child of]->');
            } else {
              descriptivePath.push('->');
            }
          }
        }

        setRelationPath(descriptivePath);

        // Generate natural language description with AI
        const pathDescription = descriptivePath.join(' ');
        callLLMForRelation(pathDescription);
        return;
      }

      for (const neighborId of graph[current] || []) {
        if (!visited.has(neighborId)) {
          visited.add(neighborId);
          queue.push([...path, neighborId]);
        }
      }
    }

    setRelationPath(null);
    setRelationDescription('No relationship found');
  };

  /**
   * Google Gemini AI call to convert path to natural language relation
   */
  const callLLMForRelation = async (pathDescription) => {
    try {
      // Get API key from environment
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

      if (!apiKey) {
        setRelationDescription('⚠️ Please add VITE_GEMINI_API_KEY to your .env file');
        return;
      }

      setRelationDescription('Analyzing relationship...');

      // Initialize Gemini AI with the new API
      const ai = new GoogleGenAI({ apiKey });

      // Extract person names and genders from the path
      const pathParts = pathDescription.split(' ');
      const firstPerson = pathParts[0]; // e.g., "Nikhil(M)"
      const lastPerson = pathParts[pathParts.length - 1]; // e.g., "Ruhansh(M)"

      // Build detailed prompt for Gemini
      const prompt = `You are a family relationship expert. Analyze the following path through a family tree and determine the exact relationship.

Path: ${pathDescription}

The path shows how to navigate from ${firstPerson} to ${lastPerson} through the family tree.

## Path Analysis Instructions

* **Directional Rules:**
    * "-[child of]->" means the first person is the child of the second person (go UP 1 generation).
    * "-[parent of]->" means the first person is the parent of the second person (go DOWN 1 generation).
* **Gender:** (M) = Male, (F) = Female.
* **Tree Structure:** All connections are strictly parent-child relationships.

Task: What is ${lastPerson} to ${firstPerson}? 

Important rules:
- Consider gender when using terms like nephew/niece, uncle/aunt, grandson/granddaughter
- Be precise: use "great-" prefixes for multiple generations (great-grandson, great-great-grandfather, etc.)
- For siblings' children: nephew/niece (if sibling has son/daughter)
- For parent's siblings: uncle/aunt
- For grandparent's siblings: great-uncle/great-aunt
- Count generations carefully
trace the path from the first person to the last person step-by-step.

WITH GENERATION CHANGE UP OR DOWN EVERY TIME YOU SEE A "child of" OR "parent of" RELATIONSHIP.

Check the below:
example: Question : Nikhil(M) -[child of]-> Veeresha & Nagamani -[parent of]-> Tejas & Vyshnavi -[parent of]-> Ruhansh(M)
Ans:  Nephew.

Respond with ONLY the relationship term (e.g., "nephew", "great-grandmother", "second cousin", "uncle"). No extra explanation.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.0-flash-exp",
        contents: prompt,
      });

      const relationshipText = response.text.trim();

      // Format the response nicely
      setRelationDescription(`${lastPerson.replace(/\(.\)/, '')} is ${firstPerson.replace(/\(.\)/, '')}'s ${relationshipText}`);

    } catch (error) {
      console.error('Gemini AI Error:', error);
      setRelationDescription(`❌ Error: ${error.message}`);
    }
  };

  // =============================================================================
  // CHATBOT - AI Assistant for Family Tree Questions
  // =============================================================================

  const handleChatSubmit = async () => {
    if (!chatInput.trim()) return;

    const userMessage = chatInput.trim();
    setChatInput('');

    // Add user message to chat
    setChatMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setChatLoading(true);

    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

      if (!apiKey) {
        setChatMessages(prev => [...prev, {
          role: 'assistant',
          content: '⚠️ Please add VITE_GEMINI_API_KEY to your .env file'
        }]);
        setChatLoading(false);
        return;
      }

      const ai = new GoogleGenAI({ apiKey });

      // Build family tree context
      const treeContext = nodes.map(node => {
        if (node.type === 'couple') {
          const partners = node.data?.partners || [node.data?.person1, node.data?.person2].filter(Boolean);
          const names = partners.map(p => `${p.label}(${p.gender})`).join(' & ');
          return `Couple: ${names}`;
        } else {
          return `Person: ${node.data.label}(${node.data.gender}, age: ${node.data.age || 'unknown'}, ${node.data.isDead ? 'deceased' : 'alive'})${node.data.notes ? ', Notes: ' + node.data.notes : ''}${node.data.conditions ? ', Conditions: ' + node.data.conditions : ''}`;
        }
      }).join('\n');

      const edgeContext = edges.map(edge => {
        const sourceNode = nodes.find(n => n.id === edge.source);
        const targetNode = nodes.find(n => n.id === edge.target);
        const sourceName = sourceNode?.data?.label || (sourceNode?.data?.partners?.[0]?.label + ' & others') || edge.source;
        const targetName = targetNode?.data?.label || edge.target;
        return `${sourceName} → ${targetName} (parent-child relationship)`;
      }).join('\n');

      const prompt = `You are a helpful AI assistant for a family tree application. Answer the user's question based on the family tree data below.

**Family Tree Members:**
${treeContext}

**Relationships (parent → child):**
${edgeContext}

**User Question:** ${userMessage}

**Instructions:**
- Answer questions about family members, relationships, medical history, ages, etc.
- Be conversational and friendly
- If you need to calculate relationships, explain your reasoning
- If information is not in the tree, say so politely
- Keep responses concise but informative

**Answer:**`;

      const response = await ai.models.generateContent({
        model: "gemini-2.0-flash-exp",
        contents: prompt,
      });

      const botResponse = response.text.trim();

      setChatMessages(prev => [...prev, { role: 'assistant', content: botResponse }]);

    } catch (error) {
      console.error('Chat Error:', error);
      setChatMessages(prev => [...prev, {
        role: 'assistant',
        content: `❌ Error: ${error.message}`
      }]);
    } finally {
      setChatLoading(false);
    }
  };

  // =============================================================================
  // RENDER
  // =============================================================================

  return (
    <div className="w-screen h-screen bg-near-black relative overflow-hidden">
      {/* Main Graph */}
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onEdgeClick={onEdgeClick}
        onInit={setReactFlowInstance}
        nodeTypes={nodeTypes}
        fitView
        minZoom={0.2}
        maxZoom={2}
        defaultEdgeOptions={{
          style: { stroke: '#60a5fa', strokeWidth: 4, cursor: 'pointer' },
          markerEnd: { type: MarkerType.ArrowClosed, color: '#60a5fa', width: 20, height: 20 },
        }}
        edgesUpdatable={false}
        edgesFocusable={true}
      >
        <Background color="#2a2a2a" gap={16} />
        <Controls className="bg-card-bg border-card-border" />
        <MiniMap
          nodeColor={(node) => {
            const colors = GENDER_COLORS[node.data.gender] || GENDER_COLORS.other;
            return colors.bg;
          }}
          maskColor="rgba(0, 0, 0, 0.6)"
        />

        {/* Top Bar - Search & Actions */}
        <Panel position="top-center" className="flex items-center gap-4 px-6 py-4">
          {/* Search Bar */}
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="flex items-center gap-3 bg-card-bg border border-card-border rounded-2xl px-5 py-3 shadow-apple-sm min-w-[400px]"
          >
            <Search size={20} className="text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, disease, or keyword..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 bg-transparent text-white placeholder-gray-500 outline-none text-sm"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="text-gray-400 hover:text-white">
                <X size={16} />
              </button>
            )}
          </motion.div>

          {/* Action Buttons */}
          <motion.button
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            onClick={() => setShowRelationModal(true)}
            className="px-5 py-3 bg-card-bg border border-card-border rounded-2xl text-white font-medium hover:bg-white/5 transition-colors shadow-apple-sm flex items-center gap-2"
          >
            <GitBranch size={18} />
          </motion.button>

          <motion.button
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.15 }}
            onClick={handleCreateCoupleToggle}
            className={`px-5 py-3 border rounded-2xl font-medium transition-colors shadow-apple-sm flex items-center gap-2 ${createCoupleMode
              ? 'bg-pink-600 border-pink-500 hover:bg-pink-700 text-white'
              : 'bg-card-bg border-card-border hover:bg-white/5 text-white'
              }`}
          >
            <span className="text-sm">
              {createCoupleMode ? `${selectedForCouple.length}` : ''}
            </span>
            <Heart size={16} className={createCoupleMode ? 'fill-white' : ''} />

          </motion.button>

          {createCoupleMode && selectedForCouple.length >= 2 && (
            <motion.button
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              onClick={handleCreateCouple}
              className="px-5 py-3 bg-green-600 border border-green-500 rounded-2xl text-white font-medium hover:bg-green-700 transition-colors shadow-apple-sm flex items-center gap-2"
            >
              Merge
            </motion.button>
          )}

          <motion.button
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            onClick={() => setShowGraphExplorer(!showGraphExplorer)}
            className="px-5 py-3 bg-card-bg border border-card-border rounded-2xl text-white font-medium hover:bg-white/5 transition-colors shadow-apple-sm flex items-center gap-2"
          >
            <Compass size={18} />
          </motion.button>

          <motion.button
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.25 }}
            onClick={() => setShowChatbot(true)}
            className="px-5 py-3 bg-accent-blue border border-blue-500 rounded-2xl text-white font-medium hover:bg-blue-600 transition-colors shadow-apple-sm flex items-center gap-2"
            title="AI Chatbot"
          >
            <MessageSquare size={18} />
          </motion.button>
        </Panel>

        {/* Re-center Button */}
        <Panel position="top-right" className="px-6 py-4">
          <div className="flex items-center gap-3">
            {/* Show All Button when filtering is active */}
            {focusedNodeId && (
              <motion.button
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                onClick={() => setFocusedNodeId(null)}
                className="px-4 py-2 bg-accent-blue border border-blue-500 rounded-xl text-white text-sm font-medium hover:bg-blue-600 transition-colors shadow-lg"
              >
                Show All
              </motion.button>
            )}

            {/* Clear Path Trace Button */}
            {pathTracedNodes.size > 0 && (
              <motion.button
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                onClick={() => setPathTracedNodes(new Set())}
                className="px-4 py-2 bg-purple-600 border border-purple-500 rounded-xl text-white text-sm font-medium hover:bg-purple-700 transition-colors shadow-lg flex items-center gap-2"
              >
                <Target size={16} />
                Clear Path ({pathTracedNodes.size} nodes)
              </motion.button>
            )}

            {/* Edge Counter for Debugging */}
            <div className="px-4 py-2 bg-card-bg border border-card-border rounded-xl text-white text-sm">
              {edges.filter(e => !e.hidden).length} / {edges.length} edges
            </div>

            {/* Force Reload Edges Button */}
            {edges.length === 0 && (
              <button
                onClick={() => {
                  const initial = getInitialData();
                  setNodes(initial.nodes);
                  setEdges(initial.edges);
                  console.log('🔄 FORCE RELOADED:', initial.edges.length, 'edges');
                }}
                className="px-4 py-2 bg-red-600 border border-red-500 rounded-xl text-white text-sm hover:bg-red-700 transition-colors"
              >
                Load Edges
              </button>
            )}

            <motion.button
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              onClick={handleRecenter}
              className="p-3 bg-card-bg border border-card-border rounded-xl text-white hover:bg-white/5 transition-colors shadow-apple-sm"
              title="Re-center graph"
            >
              <Target size={20} />
            </motion.button>
          </div>
        </Panel>

        {/* Create Couple Mode Help Panel */}
        {createCoupleMode && (
          <Panel position="bottom-center" className="px-6 py-4">
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="bg-pink-600/20 border-2 border-pink-500 rounded-2xl px-6 py-4 shadow-lg backdrop-blur-sm"
            >
              <div className="flex items-center gap-3">
                <Heart size={24} className="text-pink-400 fill-pink-400" />
                <div>
                  <div className="text-white font-semibold">Create Couple/Group Mode Active</div>
                  <div className="text-sm text-gray-300">
                    Click 2+ single nodes to select them (supports polygamy), then click "Merge Into Couple" button
                  </div>
                  {selectedForCouple.length > 0 && (
                    <div className="text-sm text-pink-300 mt-1">
                      {selectedForCouple.length} person(s) selected
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </Panel>
        )}

        {/* Click Instructions Panel */}
        <Panel position="bottom-left" className="p-4">
          <div className="bg-card-bg/95 backdrop-blur-sm border border-card-border rounded-xl p-4 max-w-sm">
            <div className="text-white font-semibold mb-2 flex items-center gap-2">
              <Info size={16} />
              Click Guide
            </div>
            <div className="space-y-1 text-xs text-gray-300">
              <div><strong>Single Click:</strong> Show 3-layer POV (grandparents → children)</div>
              <div><strong>Double Click:</strong> Edit node details</div>
              <div><strong>Ctrl+Click:</strong> Path trace (accumulative, reveals relatives progressively)</div>
            </div>
          </div>
        </Panel>
      </ReactFlow>

      {/* Floating Add Button */}
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setShowAddModal(true)}
        className="fixed bottom-8 right-8 p-5 bg-accent-blue rounded-full shadow-apple text-white hover:bg-blue-600 transition-colors z-40"
      >
        <Plus size={28} />
      </motion.button>

      {/* Side Panel Toggle */}
      <motion.button
        initial={{ x: sidePanelOpen ? 0 : -20 }}
        animate={{ x: 0 }}
        onClick={() => setSidePanelOpen(!sidePanelOpen)}
        className="fixed left-0 top-1/2 -translate-y-1/2 bg-card-bg border border-card-border rounded-r-xl p-3 shadow-apple-sm z-40 hover:bg-white/5 transition-colors"
      >
        {sidePanelOpen ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
      </motion.button>

      {/* Side Panel */}
      <AnimatePresence>
        {sidePanelOpen && (
          <motion.div
            initial={{ x: -320 }}
            animate={{ x: 0 }}
            exit={{ x: -320 }}
            className="fixed left-0 top-0 bottom-0 w-80 bg-card-bg border-r border-card-border shadow-apple z-30 overflow-y-auto"
          >
            <div className="p-6 space-y-6">
              <h2 className="text-xl font-semibold text-white mb-4">Filters & Tools</h2>

              {/* Keyword Filter */}
              <div>
                <label className="block text-sm text-gray-400 mb-2">Filter by Keyword</label>
                <div className="flex items-center gap-2 bg-near-black border border-card-border rounded-xl px-4 py-2">
                  <Search size={16} className="text-gray-500" />
                  <input
                    type="text"
                    placeholder="e.g., heart, diabetes..."
                    value={filterKeyword}
                    onChange={(e) => setFilterKeyword(e.target.value)}
                    className="flex-1 bg-transparent text-white text-sm outline-none"
                  />
                </div>
              </div>

              {/* Export/Import */}
              <div className="space-y-3">
                <button
                  onClick={() => {
                    localStorage.removeItem(STORAGE_KEY);
                    window.location.reload();
                  }}
                  className="w-full px-4 py-3 bg-red-600 border border-red-500 rounded-xl text-white hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
                >
                  <Target size={18} />
                  Reset to Default
                </button>
                <button
                  onClick={handleExport}
                  className="w-full px-4 py-3 bg-near-black border border-card-border rounded-xl text-white hover:bg-white/5 transition-colors flex items-center justify-center gap-2"
                >
                  <Download size={18} />
                  Export JSON
                </button>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full px-4 py-3 bg-near-black border border-card-border rounded-xl text-white hover:bg-white/5 transition-colors flex items-center justify-center gap-2"
                >
                  <Upload size={18} />
                  Import JSON
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json"
                  onChange={handleImport}
                  className="hidden"
                />
              </div>

              {/* Graph Stats */}
              <div className="bg-near-black border border-card-border rounded-xl p-4 space-y-2">
                <h3 className="text-sm font-semibold text-white mb-3">Graph Statistics</h3>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Total People</span>
                  <span className="text-white font-medium">{nodes.length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Connections</span>
                  <span className="text-white font-medium">{edges.length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Males</span>
                  <span className="text-white font-medium">
                    {nodes.filter((n) => n.data.gender === 'male').length}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Females</span>
                  <span className="text-white font-medium">
                    {nodes.filter((n) => n.data.gender === 'female').length}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Person Modal */}
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add New Person">
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-2">Name *</label>
            <input
              type="text"
              value={formData.label}
              onChange={(e) => setFormData({ ...formData, label: e.target.value })}
              className="w-full px-4 py-3 bg-near-black border border-card-border rounded-xl text-white outline-none focus:border-accent-blue transition-colors"
              placeholder="Enter name"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-2">Age</label>
              <input
                type="number"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                className="w-full px-4 py-3 bg-near-black border border-card-border rounded-xl text-white outline-none focus:border-accent-blue transition-colors"
                placeholder="Age"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-2">Gender</label>
              <select
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                className="w-full px-4 py-3 bg-near-black border border-card-border rounded-xl text-white outline-none focus:border-accent-blue transition-colors"
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">Notes</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-4 py-3 bg-near-black border border-card-border rounded-xl text-white outline-none focus:border-accent-blue transition-colors resize-none"
              rows={3}
              placeholder="Additional notes..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">Medical Conditions</label>
            <textarea
              value={formData.conditions}
              onChange={(e) => setFormData({ ...formData, conditions: e.target.value })}
              className="w-full px-4 py-3 bg-near-black border border-card-border rounded-xl text-white outline-none focus:border-accent-blue transition-colors resize-none"
              rows={2}
              placeholder="List any medical conditions..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">Marriage Note</label>
            <input
              type="text"
              value={formData.marriageNote}
              onChange={(e) => setFormData({ ...formData, marriageNote: e.target.value })}
              className="w-full px-4 py-3 bg-near-black border border-card-border rounded-xl text-white outline-none focus:border-accent-blue transition-colors"
              placeholder="e.g., Married to..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">Keywords / Tags</label>
            <input
              type="text"
              value={formData.keywords}
              onChange={(e) => setFormData({ ...formData, keywords: e.target.value })}
              className="w-full px-4 py-3 bg-near-black border border-card-border rounded-xl text-white outline-none focus:border-accent-blue transition-colors"
              placeholder="e.g., doctor, engineer, mumbai (comma-separated)"
            />
            <div className="text-xs text-gray-500 mt-1">Used for searching. Separate with commas.</div>
          </div>

          <div>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isDead}
                onChange={(e) => setFormData({ ...formData, isDead: e.target.checked })}
                className="w-5 h-5 rounded border-card-border bg-card-bg text-accent-blue focus:ring-accent-blue focus:ring-2"
              />
              <span className="text-white">Deceased</span>
            </label>
          </div>

          {formData.isDead && (
            <div>
              <label className="block text-sm text-gray-400 mb-2">Cause of Death</label>
              <input
                type="text"
                value={formData.causeOfDeath}
                onChange={(e) => setFormData({ ...formData, causeOfDeath: e.target.value })}
                className="w-full px-4 py-3 bg-near-black border border-card-border rounded-xl text-white outline-none focus:border-accent-blue transition-colors"
                placeholder="e.g., Natural causes, Accident, etc."
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-2">Mother (Optional)</label>
              <select
                value={formData.mother}
                onChange={(e) => setFormData({ ...formData, mother: e.target.value })}
                className="w-full px-4 py-3 bg-near-black border border-card-border rounded-xl text-white outline-none focus:border-accent-blue transition-colors"
              >
                <option value="">Select mother</option>
                {nodes
                  .filter((n) => n.data.gender === 'female')
                  .map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.data.label}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-2">Father (Optional)</label>
              <select
                value={formData.father}
                onChange={(e) => setFormData({ ...formData, father: e.target.value })}
                className="w-full px-4 py-3 bg-near-black border border-card-border rounded-xl text-white outline-none focus:border-accent-blue transition-colors"
              >
                <option value="">Select father</option>
                {nodes
                  .filter((n) => n.data.gender === 'male')
                  .map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.data.label}
                    </option>
                  ))}
              </select>
            </div>
          </div>

          <button
            onClick={handleAddPerson}
            className="w-full px-6 py-3 bg-accent-blue rounded-xl text-white font-medium hover:bg-blue-600 transition-colors mt-4"
          >
            Add Person
          </button>
        </div>
      </Modal>

      {/* Node Details Modal */}
      <Modal
        isOpen={showNodeModal}
        onClose={() => {
          setShowNodeModal(false);
          setSelectedNode(null);
          setEditingNode(false);
        }}
        title={selectedNode?.data.label || 'Person Details'}
      >
        {selectedNode && (
          <div className="space-y-6">
            {/* Editable Biodata */}
            {editingNode ? (
              <div className="bg-near-black border border-card-border rounded-xl p-6 space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Name</label>
                  <input
                    type="text"
                    value={nodeEditData.label}
                    onChange={(e) => setNodeEditData({ ...nodeEditData, label: e.target.value })}
                    className="w-full px-4 py-3 bg-card-bg border border-card-border rounded-xl text-white outline-none focus:border-accent-blue transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Age</label>
                  <input
                    type="number"
                    value={nodeEditData.age}
                    onChange={(e) => setNodeEditData({ ...nodeEditData, age: e.target.value })}
                    className="w-full px-4 py-3 bg-card-bg border border-card-border rounded-xl text-white outline-none focus:border-accent-blue transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Gender</label>
                  <select
                    value={nodeEditData.gender}
                    onChange={(e) => setNodeEditData({ ...nodeEditData, gender: e.target.value })}
                    className="w-full px-4 py-3 bg-card-bg border border-card-border rounded-xl text-white outline-none focus:border-accent-blue transition-colors"
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Marriage Note</label>
                  <input
                    type="text"
                    value={nodeEditData.marriageNote}
                    onChange={(e) => setNodeEditData({ ...nodeEditData, marriageNote: e.target.value })}
                    placeholder="e.g., Married to..."
                    className="w-full px-4 py-3 bg-card-bg border border-card-border rounded-xl text-white outline-none focus:border-accent-blue transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Notes</label>
                  <textarea
                    value={nodeEditData.notes}
                    onChange={(e) => setNodeEditData({ ...nodeEditData, notes: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-3 bg-card-bg border border-card-border rounded-xl text-white outline-none focus:border-accent-blue transition-colors resize-none"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Medical Conditions</label>
                  <textarea
                    value={nodeEditData.conditions}
                    onChange={(e) => setNodeEditData({ ...nodeEditData, conditions: e.target.value })}
                    rows={2}
                    className="w-full px-4 py-3 bg-card-bg border border-card-border rounded-xl text-white outline-none focus:border-accent-blue transition-colors resize-none"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Keywords / Tags</label>
                  <input
                    type="text"
                    value={nodeEditData.keywords}
                    onChange={(e) => setNodeEditData({ ...nodeEditData, keywords: e.target.value })}
                    placeholder="e.g., doctor, engineer, mumbai (comma-separated)"
                    className="w-full px-4 py-3 bg-card-bg border border-card-border rounded-xl text-white outline-none focus:border-accent-blue transition-colors"
                  />
                  <div className="text-xs text-gray-500 mt-1">Used for searching. Separate with commas.</div>
                </div>
                <div>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={nodeEditData.isDead}
                      onChange={(e) => setNodeEditData({ ...nodeEditData, isDead: e.target.checked })}
                      className="w-5 h-5 rounded border-card-border bg-card-bg text-accent-blue focus:ring-accent-blue focus:ring-2"
                    />
                    <span className="text-white">Deceased</span>
                  </label>
                </div>
                {nodeEditData.isDead && (
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Cause of Death</label>
                    <input
                      type="text"
                      value={nodeEditData.causeOfDeath}
                      onChange={(e) => setNodeEditData({ ...nodeEditData, causeOfDeath: e.target.value })}
                      className="w-full px-4 py-3 bg-card-bg border border-card-border rounded-xl text-white outline-none focus:border-accent-blue transition-colors"
                      placeholder="e.g., Natural causes, Accident, etc."
                    />
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-near-black border border-card-border rounded-xl p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <User size={20} className="text-accent-blue" />
                  <div>
                    <div className="text-sm text-gray-400">Name</div>
                    <div className="text-white font-medium">{selectedNode.data.label}</div>
                  </div>
                </div>
                {selectedNode.data.age && (
                  <div className="flex items-center gap-3">
                    <Activity size={20} className="text-accent-blue" />
                    <div>
                      <div className="text-sm text-gray-400">Age</div>
                      <div className="text-white font-medium">{selectedNode.data.age} years</div>
                    </div>
                  </div>
                )}
                <div className="flex items-center gap-3">
                  <User size={20} className="text-accent-blue" />
                  <div>
                    <div className="text-sm text-gray-400">Gender</div>
                    <div className="text-white font-medium capitalize">{selectedNode.data.gender}</div>
                  </div>
                </div>
                {selectedNode.data.marriageNote && (
                  <div className="flex items-center gap-3">
                    <Heart size={20} className="text-pink-500" />
                    <div>
                      <div className="text-sm text-gray-400">Marriage</div>
                      <div className="text-white font-medium">{selectedNode.data.marriageNote}</div>
                    </div>
                  </div>
                )}
                {selectedNode.data.notes && (
                  <div>
                    <div className="text-sm text-gray-400 mb-1">Notes</div>
                    <div className="text-white">{selectedNode.data.notes}</div>
                  </div>
                )}
                {selectedNode.data.conditions && (
                  <div>
                    <div className="text-sm text-gray-400 mb-1">Medical Conditions</div>
                    <div className="text-white">{selectedNode.data.conditions}</div>
                  </div>
                )}
              </div>
            )}

            {/* Action Buttons */}
            {editingNode ? (
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={handleSaveNodeEdit}
                  className="px-6 py-3 bg-green-600 rounded-xl text-white font-medium hover:bg-green-700 transition-colors"
                >
                  ✓ Save Changes
                </button>
                <button
                  onClick={() => setEditingNode(false)}
                  className="px-6 py-3 bg-gray-600 rounded-xl text-white font-medium hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <>
                <button
                  onClick={() => setEditingNode(true)}
                  className="w-full px-6 py-3 bg-accent-blue rounded-xl text-white font-medium hover:bg-blue-600 transition-colors flex items-center justify-center gap-2"
                >
                  <User size={18} />
                  Edit Person
                </button>

                <div className="grid grid-cols-2 gap-3">
                  {/* Only show Add Child for couple nodes */}
                  {selectedNode.type === 'couple' && (
                    <button
                      onClick={handleAddChild}
                      className="px-4 py-3 bg-near-black border border-card-border rounded-xl text-white hover:bg-white/5 transition-colors flex items-center justify-center gap-2"
                    >
                      <Plus size={18} />
                      Add Child
                    </button>
                  )}
                  <button
                    onClick={handleCenterNode}
                    className={`px-4 py-3 bg-near-black border border-card-border rounded-xl text-white hover:bg-white/5 transition-colors flex items-center justify-center gap-2 ${selectedNode.type !== 'couple' ? 'col-span-2' : ''}`}
                  >
                    <Target size={18} />
                    Center
                  </button>
                </div>
              </>
            )}

            {/* Delete Button - always visible */}
            {!editingNode && (
              <button
                onClick={() => handleDeleteNode(selectedNode.id)}
                className="w-full px-4 py-3 bg-red-600/10 border border-red-500/50 rounded-xl text-red-400 hover:bg-red-600/20 transition-colors flex items-center justify-center gap-2"
              >
                <X size={18} />
                Delete Node
              </button>
            )}
          </div>
        )}
      </Modal>

      {/* Couple Person Modal - Edit individual person in couple */}
      <Modal
        isOpen={showCouplePersonModal}
        onClose={() => {
          setShowCouplePersonModal(false);
          setSelectedCouplePerson(null);
        }}
        title={selectedCouplePerson?.data.label || 'Edit Person'}
      >
        {selectedCouplePerson && (
          <div className="space-y-6">
            <div className="bg-near-black border border-card-border rounded-xl p-6 space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-2">Name</label>
                <input
                  type="text"
                  value={couplePersonEditData.label}
                  onChange={(e) => setCouplePersonEditData({ ...couplePersonEditData, label: e.target.value })}
                  className="w-full px-4 py-3 bg-card-bg border border-card-border rounded-xl text-white outline-none focus:border-accent-blue transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-2">Age</label>
                <input
                  type="number"
                  value={couplePersonEditData.age}
                  onChange={(e) => setCouplePersonEditData({ ...couplePersonEditData, age: e.target.value })}
                  className="w-full px-4 py-3 bg-card-bg border border-card-border rounded-xl text-white outline-none focus:border-accent-blue transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-2">Gender</label>
                <select
                  value={couplePersonEditData.gender}
                  onChange={(e) => setCouplePersonEditData({ ...couplePersonEditData, gender: e.target.value })}
                  className="w-full px-4 py-3 bg-card-bg border border-card-border rounded-xl text-white outline-none focus:border-accent-blue transition-colors"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-2">Notes</label>
                <textarea
                  value={couplePersonEditData.notes}
                  onChange={(e) => setCouplePersonEditData({ ...couplePersonEditData, notes: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-3 bg-card-bg border border-card-border rounded-xl text-white outline-none focus:border-accent-blue transition-colors resize-none"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-2">Medical Conditions</label>
                <textarea
                  value={couplePersonEditData.conditions}
                  onChange={(e) => setCouplePersonEditData({ ...couplePersonEditData, conditions: e.target.value })}
                  rows={2}
                  className="w-full px-4 py-3 bg-card-bg border border-card-border rounded-xl text-white outline-none focus:border-accent-blue transition-colors resize-none"
                />
              </div>
              <div>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={couplePersonEditData.isDead}
                    onChange={(e) => setCouplePersonEditData({ ...couplePersonEditData, isDead: e.target.checked })}
                    className="w-5 h-5 rounded border-card-border bg-card-bg text-accent-blue focus:ring-accent-blue focus:ring-2"
                  />
                  <span className="text-white">Deceased</span>
                </label>
              </div>
              {couplePersonEditData.isDead && (
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Cause of Death</label>
                  <input
                    type="text"
                    value={couplePersonEditData.causeOfDeath}
                    onChange={(e) => setCouplePersonEditData({ ...couplePersonEditData, causeOfDeath: e.target.value })}
                    className="w-full px-4 py-3 bg-card-bg border border-card-border rounded-xl text-white outline-none focus:border-accent-blue transition-colors"
                    placeholder="e.g., Natural causes, Accident, etc."
                  />
                </div>
              )}
            </div>

            <button
              onClick={handleSaveCouplePersonData}
              className="w-full px-6 py-3 bg-accent-blue rounded-xl text-white font-medium hover:bg-blue-600 transition-colors"
            >
              Save Changes
            </button>

            {/* Note: Can't delete individual from couple - must delete whole couple */}
            <p className="text-sm text-gray-400 text-center">
              💡 To delete this person, delete the entire couple node from the couple info modal (click the pink heart)
            </p>
          </div>
        )}
      </Modal>

      {/* Couple Info Modal - Edit couple-level information */}
      <Modal
        isOpen={showCoupleInfoModal}
        onClose={() => {
          setShowCoupleInfoModal(false);
          setSelectedCoupleInfo(null);
        }}
        title="Couple Information"
      >
        {selectedCoupleInfo && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-pink-600/20 to-pink-500/20 border border-pink-500/30 rounded-xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <Heart size={24} className="text-pink-400 fill-pink-400" />
                <div className="text-xl font-semibold text-white">
                  {(() => {
                    const partners = selectedCoupleInfo.coupleData.partners ||
                      [selectedCoupleInfo.coupleData.person1, selectedCoupleInfo.coupleData.person2];
                    return partners.map(p => p.label).join(' & ');
                  })()}
                </div>
              </div>

              {/* Show all partners */}
              <div className="mt-4 space-y-2">
                <div className="text-sm text-gray-400 mb-2">Partners in this group:</div>
                {(() => {
                  const partners = selectedCoupleInfo.coupleData.partners ||
                    [selectedCoupleInfo.coupleData.person1, selectedCoupleInfo.coupleData.person2];
                  return partners.map((partner, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-sm text-white bg-white/5 rounded-lg px-3 py-2">
                      <span className="font-semibold">{partner.label}</span>
                      <span className="text-gray-400">•</span>
                      <span className="text-gray-400 capitalize">{partner.gender}</span>
                      {partner.age && <><span className="text-gray-400">•</span><span className="text-gray-400">{partner.age} yrs</span></>}
                    </div>
                  ));
                })()}
              </div>
            </div>

            <div className="bg-near-black border border-card-border rounded-xl p-6 space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-2">Marriage Date</label>
                <input
                  type="text"
                  placeholder="e.g., June 2010"
                  value={coupleEditData.marriageDate}
                  onChange={(e) => setCoupleEditData({ ...coupleEditData, marriageDate: e.target.value })}
                  className="w-full px-4 py-3 bg-card-bg border border-card-border rounded-xl text-white outline-none focus:border-accent-blue transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-2">Group Notes</label>
                <textarea
                  placeholder="Notes about this couple/group..."
                  value={coupleEditData.notes}
                  onChange={(e) => setCoupleEditData({ ...coupleEditData, notes: e.target.value })}
                  rows={4}
                  className="w-full px-4 py-3 bg-card-bg border border-card-border rounded-xl text-white outline-none focus:border-accent-blue transition-colors resize-none"
                />
              </div>
            </div>

            <button
              onClick={handleSaveCoupleInfo}
              className="w-full px-6 py-3 bg-pink-600 rounded-xl text-white font-medium hover:bg-pink-700 transition-colors"
            >
              Save Group Info
            </button>

            {/* Add Partner Button - for polygamy support */}
            <button
              onClick={() => {
                const availableNodes = nodes.filter(n =>
                  n.type !== 'couple' &&
                  n.id !== selectedCoupleInfo.nodeId &&
                  !selectedCoupleInfo.coupleData.partners?.some(p => p.id === n.id)
                );

                if (availableNodes.length === 0) {
                  alert('No available people to add as partner. Create new people first.');
                  return;
                }

                const nodeId = prompt(
                  `Add partner to this group:\n\nAvailable people:\n${availableNodes.map(n => `${n.data.label} (ID: ${n.id})`).join('\n')}\n\nEnter person ID to add:`
                );

                if (nodeId) {
                  handleAddPartnerToCouple(selectedCoupleInfo.nodeId, nodeId);
                  setShowCoupleInfoModal(false);
                }
              }}
              className="w-full px-6 py-3 bg-purple-600 rounded-xl text-white font-medium hover:bg-purple-700 transition-colors flex items-center justify-center gap-2"
            >
              <UserPlus size={20} />
              Add Partner to Group
            </button>

            {/* Add Child Button */}
            <button
              onClick={() => {
                const coupleNode = nodes.find(n => n.id === selectedCoupleInfo.nodeId);
                if (coupleNode) {
                  handleAddChildFromCouple(selectedCoupleInfo.nodeId, coupleNode.position);
                }
              }}
              className="w-full px-6 py-3 bg-accent-blue rounded-xl text-white font-medium hover:bg-blue-600 transition-colors flex items-center justify-center gap-2"
            >
              <UserPlus size={20} />
              Add Child
            </button>

            {/* Delete Couple Button */}
            <button
              onClick={() => handleDeleteCouple(selectedCoupleInfo.nodeId)}
              className="w-full px-4 py-3 bg-red-600/10 border border-red-500/50 rounded-xl text-red-400 hover:bg-red-600/20 transition-colors flex items-center justify-center gap-2"
            >
              <X size={18} />
              Delete Couple
            </button>
          </div>
        )}
      </Modal>

      {/* Find Relation Modal */}
      <Modal
        isOpen={showRelationModal}
        onClose={() => {
          setShowRelationModal(false);
          setRelationPath(null);
          setRelationDescription('');
        }}
        title="Find Relationship"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-2">From Person</label>
            <select
              value={relationFrom}
              onChange={(e) => setRelationFrom(e.target.value)}
              className="w-full px-4 py-3 bg-near-black border border-card-border rounded-xl text-white outline-none focus:border-accent-blue transition-colors"
            >
              <option value="">Select person</option>
              {nodes.filter(n => n.type !== 'couple').map((n) => (
                <option key={n.id} value={n.id}>
                  {n.data.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">To Person</label>
            <select
              value={relationTo}
              onChange={(e) => setRelationTo(e.target.value)}
              className="w-full px-4 py-3 bg-near-black border border-card-border rounded-xl text-white outline-none focus:border-accent-blue transition-colors"
            >
              <option value="">Select person</option>
              {nodes.filter(n => n.type !== 'couple').map((n) => (
                <option key={n.id} value={n.id}>
                  {n.data.label}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={findRelationship}
            className="w-full px-6 py-3 bg-accent-blue rounded-xl text-white font-medium hover:bg-blue-600 transition-colors"
          >
            Find Relationship
          </button>

          {/* Results */}
          {relationPath && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-near-black border border-card-border rounded-xl p-4 space-y-3"
            >
              <h3 className="text-sm font-semibold text-white">Path Found:</h3>
              <div className="text-gray-300 text-sm">{relationPath.join(' ')}</div>
              {relationDescription && (
                <>
                  <h3 className="text-sm font-semibold text-white mt-4">Relationship:</h3>
                  <div className="text-accent-blue font-medium">{relationDescription}</div>
                </>
              )}
            </motion.div>
          )}
          {relationPath === null && relationDescription && (
            <div className="text-red-400 text-sm">{relationDescription}</div>
          )}
        </div>
      </Modal>

      {/* Graph Explorer Modal */}
      <Modal
        isOpen={showGraphExplorer}
        onClose={() => setShowGraphExplorer(false)}
        title="Graph Explorer"
      >
        <div className="space-y-4">
          <p className="text-gray-300 text-sm">
            Explore your family tree graph. This panel can show advanced analytics, generation
            levels, common ancestors, and more.
          </p>
          <div className="bg-near-black border border-card-border rounded-xl p-4 space-y-2">
            <div className="text-sm text-gray-400">Feature coming soon:</div>
            <ul className="list-disc list-inside text-sm text-gray-300 space-y-1">
              <li>Common ancestor finder</li>
              <li>Generation visualization</li>
              <li>Family branch analysis</li>
              <li>Degree of separation calculator</li>
            </ul>
          </div>
        </div>
      </Modal>

      {/* AI Chatbot Modal */}
      <Modal
        isOpen={showChatbot}
        onClose={() => setShowChatbot(false)}
        title="🤖 AI Family Tree Assistant"
      >
        <div className="space-y-4">
          <p className="text-gray-300 text-sm">
            Ask me anything about your family tree! I can help with relationships, medical history, ages, and more.
          </p>

          {/* Chat Messages */}
          <div className="bg-near-black border border-card-border rounded-xl p-4 max-h-96 overflow-y-auto space-y-3">
            {chatMessages.length === 0 ? (
              <div className="text-center text-gray-500 py-8">
                <MessageSquare size={48} className="mx-auto mb-3 opacity-50" />
                <p>Start a conversation!</p>
                <p className="text-xs mt-2">Try: "Who is the oldest person?" or "Who has diabetes?"</p>
              </div>
            ) : (
              chatMessages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-lg ${msg.role === 'user'
                      ? 'bg-accent-blue text-white ml-8'
                      : 'bg-card-bg text-gray-300 mr-8'
                    }`}
                >
                  <div className="text-xs mb-1 opacity-70">
                    {msg.role === 'user' ? 'You' : '🤖 AI Assistant'}
                  </div>
                  <div className="text-sm whitespace-pre-wrap">{msg.content}</div>
                </div>
              ))
            )}
            {chatLoading && (
              <div className="bg-card-bg text-gray-300 mr-8 p-3 rounded-lg">
                <div className="text-xs mb-1 opacity-70">🤖 AI Assistant</div>
                <div className="flex items-center gap-2 text-sm">
                  <div className="animate-pulse">Thinking...</div>
                </div>
              </div>
            )}
          </div>

          {/* Chat Input */}
          <div className="flex gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleChatSubmit()}
              placeholder="Ask about your family tree..."
              disabled={chatLoading}
              className="flex-1 px-4 py-3 bg-near-black border border-card-border rounded-xl text-white outline-none focus:border-accent-blue transition-colors disabled:opacity-50"
            />
            <button
              onClick={handleChatSubmit}
              disabled={chatLoading || !chatInput.trim()}
              className="px-6 py-3 bg-accent-blue rounded-xl text-white font-medium hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Send
            </button>
          </div>

          {/* Clear Chat */}
          {chatMessages.length > 0 && (
            <button
              onClick={() => setChatMessages([])}
              className="w-full px-4 py-2 bg-red-600/10 border border-red-500/50 rounded-xl text-red-400 hover:bg-red-600/20 transition-colors text-sm"
            >
              Clear Chat History
            </button>
          )}
        </div>
      </Modal>
    </div>
  );
};

// Wrapper to provide React Flow context
const FamilyTreeApp = () => {
  return <FamilyTree />;
};

export default FamilyTreeApp;
