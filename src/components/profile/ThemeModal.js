// components/profile/ThemeModal.js
import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { useThemeColors } from '../../hooks/useThemeColors';
import Feather from 'react-native-vector-icons/Feather';

const ThemeModal = ({ visible, onClose }) => {
  const { theme, changeTheme } = useTheme();
  const Colors = useThemeColors();

  const styles = makeStyles(Colors);

  const themes = [
    {
      id: 'light',
      name: 'Light',
      icon: 'sun',
      description: 'Clean and bright interface',
    },
    {
      id: 'dark',
      name: 'Dark',
      icon: 'moon',
      description: 'Easy on the eyes at night',
    },
  ];

  const handleThemeChange = selectedTheme => {
    changeTheme(selectedTheme);
    setTimeout(onClose, 300);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Choose Theme</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Feather name="x" size={24} color={Colors.textPrimary} />
            </TouchableOpacity>
          </View>

          <View style={styles.themeOptions}>
            {themes.map(item => (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.themeOption,
                  theme === item.id && styles.themeOptionSelected,
                ]}
                onPress={() => handleThemeChange(item.id)}
              >
                <View style={styles.themeOptionContent}>
                  <View
                    style={[
                      styles.themeIconBox,
                      {
                        backgroundColor:
                          theme === item.id ? Colors.primary : Colors.iconBox,
                      },
                    ]}
                  >
                    <Feather
                      name={item.icon}
                      size={24}
                      color={theme === item.id ? '#FFFFFF' : Colors.primary}
                    />
                  </View>
                  <View style={styles.themeTextContainer}>
                    <Text style={styles.themeName}>{item.name}</Text>
                    <Text style={styles.themeDescription}>
                      {item.description}
                    </Text>
                  </View>
                </View>
                {theme === item.id && (
                  <Feather
                    name="check-circle"
                    size={24}
                    color={Colors.primary}
                  />
                )}
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.themeHint}>
            Theme changes are applied immediately and saved automatically
          </Text>
        </View>
      </SafeAreaView>
    </Modal>
  );
};

const makeStyles = Colors =>
  StyleSheet.create({
    modalContainer: {
      flex: 1,
      justifyContent: 'flex-end',
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    modalContent: {
      backgroundColor: Colors.card,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      paddingBottom: 30,
    },
    modalHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingTop: 20,
      paddingBottom: 10,
      borderBottomWidth: 1,
      borderBottomColor: Colors.border,
    },
    modalTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: Colors.textPrimary,
    },
    closeButton: {
      padding: 4,
    },
    themeOptions: {
      paddingHorizontal: 20,
      paddingTop: 20,
    },
    themeOption: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 16,
      paddingHorizontal: 16,
      borderRadius: 16,
      marginBottom: 12,
      backgroundColor: Colors.background,
      borderWidth: 2,
      borderColor: 'transparent',
    },
    themeOptionSelected: {
      borderColor: Colors.primary,
      backgroundColor: Colors.background,
    },
    themeOptionContent: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    themeIconBox: {
      width: 48,
      height: 48,
      borderRadius: 24,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 16,
    },
    themeTextContainer: {
      flex: 1,
    },
    themeName: {
      fontSize: 16,
      fontWeight: '600',
      color: Colors.textPrimary,
      marginBottom: 4,
    },
    themeDescription: {
      fontSize: 13,
      color: Colors.textSecondary,
    },
    themeHint: {
      textAlign: 'center',
      fontSize: 12,
      color: Colors.muted,
      marginTop: 20,
      paddingHorizontal: 20,
    },
  });

export default ThemeModal;
