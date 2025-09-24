export interface ThemeColors {
  primary: string;
  background: string;
  card: string;
  text: string;
  border: string;
  notification: string;
  accent: string;
  surface: string;
  error: string;
  success: string;
  warning: string;
  disabled: string;
  placeholder: string;
  backdrop: string;
  onSurface: string;
  elevation: {
    level0: string;
    level1: string;
    level2: string;
    level3: string;
    level4: string;
    level5: string;
  };
}

export interface ThemeFonts {
  regular: {
    fontFamily: string;
    fontWeight?: string;
  };
  medium: {
    fontFamily: string;
    fontWeight?: string;
  };
  light: {
    fontFamily: string;
    fontWeight?: string;
  };
  thin: {
    fontFamily: string;
    fontWeight?: string;
  };
}

export interface Theme {
  dark: boolean;
  colors: ThemeColors;
  fonts: ThemeFonts;
}

export const lightTheme: Theme = {
  dark: false,
  colors: {
    primary: '#6200EE',
    background: '#F6F8FA',
    card: '#FFFFFF',
    text: '#1A1A1A',
    border: '#E0E0E0',
    notification: '#FF4081',
    accent: '#03DAC6',
    surface: '#FFFFFF',
    error: '#B00020',
    success: '#4CAF50',
    warning: '#FB8C00',
    disabled: '#BDBDBD',
    placeholder: '#9E9E9E',
    backdrop: 'rgba(0, 0, 0, 0.5)',
    onSurface: '#1A1A1A',
    elevation: {
      level0: 'transparent',
      level1: '#F5F5F5',
      level2: '#EEEEEE',
      level3: '#E0E0E0',
      level4: '#BDBDBD',
      level5: '#9E9E9E',
    },
  },
  fonts: {
    regular: {
      fontFamily: 'System',
      fontWeight: '400',
    },
    medium: {
      fontFamily: 'System',
      fontWeight: '500',
    },
    light: {
      fontFamily: 'System',
      fontWeight: '300',
    },
    thin: {
      fontFamily: 'System',
      fontWeight: '100',
    },
  },
};

export const darkTheme: Theme = {
  dark: true,
  colors: {
    primary: '#BB86FC',
    background: '#121212',
    card: '#1E1E1E',
    text: '#FFFFFF',
    border: '#2C2C2C',
    notification: '#FF4081',
    accent: '#03DAC6',
    surface: '#1E1E1E',
    error: '#CF6679',
    success: '#81C784',
    warning: '#FFB74D',
    disabled: '#757575',
    placeholder: '#9E9E9E',
    backdrop: 'rgba(0, 0, 0, 0.5)',
    onSurface: '#FFFFFF',
    elevation: {
      level0: 'transparent',
      level1: '#2C2C2C',
      level2: '#383838',
      level3: '#454545',
      level4: '#5C5C5C',
      level5: '#737373',
    },
  },
  fonts: {
    regular: {
      fontFamily: 'System',
      fontWeight: '400',
    },
    medium: {
      fontFamily: 'System',
      fontWeight: '500',
    },
    light: {
      fontFamily: 'System',
      fontWeight: '300',
    },
    thin: {
      fontFamily: 'System',
      fontWeight: '100',
    },
  },
};
