// Every place the map can show, by key. The map's geometry (data/map.json) uses these keys;
// a landmark from Sanity points at one of them, and the Studio offers this list to pick from.
// Adding a key means adding its geometry to data/map.json (tools/split_data.py) first.
export const LANDMARK_KEYS = [
  {key: 'tree-walk', title: "Tree Walk", type: 'zone'},
  {key: 'commemorative-garden', title: "Commemorative Garden", type: 'zone'},
  {key: 'the-heart', title: "The Heart", type: 'zone'},
  {key: 'cafe-and-washrooms', title: "Caf\u00e9 and washrooms", type: 'zone'},
  {key: 'highlanders-memorial', title: "Highlanders Memorial", type: 'feature'},
  {key: 'welcome-and-wayfinding-area', title: "Welcome and wayfinding area", type: 'feature'},
  {key: 'al-purdy-statue', title: "Al Purdy statue", type: 'feature'},
  {key: 'flexible-lawn', title: "Flexible lawn", type: 'feature'},
  {key: 'restoration-zones', title: "Restoration zones", type: 'feature'},
  {key: 'permeable-tree-grove', title: "Permeable tree grove", type: 'feature'},
  {key: 'performance-platform', title: "Performance platform", type: 'feature'},
  {key: 'interactive-water-feature', title: "Interactive water feature", type: 'feature'},
  {key: 'seating-boulders', title: "Seating boulders", type: 'feature'},
  {key: 'running-path', title: "Running path", type: 'feature'},
  {key: 'king-edward-vii-sculpture', title: "King Edward VII sculpture", type: 'feature'},
  {key: 'wellesley-streetscape', title: "Wellesley streetscape", type: 'feature'},
  {key: 'fountain-garden', title: "Fountain Garden", type: 'feature'},
  {key: 'labyrinth', title: "Labyrinth", type: 'feature'},
  {key: 'garden-of-service-and-reflection', title: "Garden of Service and Reflection", type: 'feature'},
] as const

export type LandmarkKey = (typeof LANDMARK_KEYS)[number]['key']
