// Jest Setup & Native Module Mocks for MedRescue LBS Integration Tests (Milestone 6)
global.__DEV__ = true;

jest.mock('react-native', () => {
  const React = require('react');
  const createComponent = (name) =>
    React.forwardRef((props, ref) =>
      React.createElement(name, { ...props, ref }, props.children)
    );

  return {
    Platform: {
      OS: 'android',
      select: (obj) => obj.android || obj.default,
    },
    StyleSheet: {
      create: (styles) => styles,
      flatten: (style) => style,
      absoluteFillObject: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
    },
    Alert: {
      alert: jest.fn(),
    },
    AppState: {
      currentState: 'active',
      addEventListener: jest.fn(() => ({ remove: jest.fn() })),
    },
    useWindowDimensions: () => ({ width: 390, height: 844, scale: 3, fontScale: 1 }),
    View: createComponent('View'),
    Text: createComponent('Text'),
    TextInput: createComponent('TextInput'),
    TouchableOpacity: createComponent('TouchableOpacity'),
    ScrollView: createComponent('ScrollView'),
    KeyboardAvoidingView: createComponent('KeyboardAvoidingView'),
    Modal: ({ visible, children }) =>
      visible ? React.createElement('Modal', { visible }, children) : null,
    FlatList: ({ data = [], renderItem, keyExtractor, ListEmptyComponent }) => {
      if (!data.length && ListEmptyComponent) {
        return ListEmptyComponent;
      }
      return React.createElement(
        'FlatList',
        null,
        data.map((item, index) =>
          React.createElement(
            React.Fragment,
            { key: keyExtractor ? keyExtractor(item, index) : String(index) },
            renderItem({ item, index })
          )
        )
      );
    },
    StatusBar: createComponent('StatusBar'),
    Image: createComponent('Image'),
  };
});

jest.mock('react-native-reanimated', () => {
  const React = require('react');
  const AnimatedView = React.forwardRef((props, ref) =>
    React.createElement('AnimatedView', { ...props, ref }, props.children)
  );
  return {
    __esModule: true,
    default: {
      View: AnimatedView,
    },
    View: AnimatedView,
    useSharedValue: (val) => ({ value: val }),
    useAnimatedStyle: (fn) => fn(),
    withRepeat: (val) => val,
    withSequence: (...vals) => vals[0],
    withTiming: (val) => val,
    withSpring: (val) => val,
    cancelAnimation: jest.fn(),
    Easing: {
      inOut: () => () => 0,
      ease: () => 0,
    },
    FadeInDown: {
      delay: () => ({
        duration: () => ({}),
      }),
    },
  };
});

jest.mock('expo-secure-store', () => ({
  AFTER_FIRST_UNLOCK: 'AFTER_FIRST_UNLOCK',
  isAvailableAsync: jest.fn(async () => true),
  setItemAsync: jest.fn(async () => undefined),
  getItemAsync: jest.fn(async () => null),
  deleteItemAsync: jest.fn(async () => undefined),
}));

jest.mock('expo-file-system', () => {
  class MockFile {
    constructor(dir, name) {
      this.uri = `${dir}/${name}`;
      this.exists = false;
    }
    create() {
      this.exists = true;
    }
    write() {}
    async text() {
      return '{}';
    }
  }
  return {
    Paths: { document: 'file:///mock_document_dir' },
    File: MockFile,
    documentDirectory: 'file:///mock_document_dir/',
    getInfoAsync: jest.fn(async () => ({ exists: false })),
    makeDirectoryAsync: jest.fn(async () => undefined),
    readAsStringAsync: jest.fn(async () => '[]'),
    writeAsStringAsync: jest.fn(async () => undefined),
  };
});

jest.mock('expo-location', () => ({
  Accuracy: { Balanced: 3, High: 5 },
  requestForegroundPermissionsAsync: jest.fn(async () => ({ status: 'granted' })),
  getCurrentPositionAsync: jest.fn(async () => ({
    coords: { latitude: -7.9208, longitude: 112.5982, speed: 0 },
    timestamp: Date.now(),
  })),
  watchPositionAsync: jest.fn(async () => ({ remove: jest.fn() })),
}));
