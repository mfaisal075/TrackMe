import React, { useState, useRef } from 'react';
import { View, Text, TextInput, StyleSheet, Pressable } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { useThemeColors } from '../hooks/useThemeColors';
import { useTheme } from '../context/ThemeContext';
import { Radius, Spacing } from '../styles/globalStyles';

const InputField = ({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = 'default',
  secureTextEntry = false,
  leftIcon,
  autoCapitalize = 'none',
  multiline = false,
  numberOfLines = 1,
  style,
  required = false,
  maxLength,
  editable = true,
}) => {
  const Colors = useThemeColors();
  const { isDark } = useTheme();
  const styles = makeStyles(Colors, isDark);
  
  const [isFocused, setIsFocused] = useState(false);
  const [isVisible, setIsVisible] = useState(!secureTextEntry);
  const textInputRef = useRef(null);

  const charCount = value ? value.length : 0;

  const handlePress = () => {
    if (textInputRef.current) {
      textInputRef.current.focus();
    }
  };

  return (
    <View style={[styles.container, style]}>
      <View style={styles.labelWrapper}>
        {label && (
          <Text style={styles.label}>
            {label}
            {required && (
              <Text style={{ color: Colors.error || 'red' }}> *</Text>
            )}
          </Text>
        )}
      </View>
      <Pressable
        onPress={handlePress}
        style={[
          styles.inputWrapper,
          multiline && {
            minHeight: 100,
            alignItems: 'flex-start',
            paddingVertical: 12,
          },
          !multiline && { height: 54 },
          isFocused && styles.focusedWrapper,
          !editable && styles.disabledWrapper,
        ]}
      >
        {leftIcon && (
          <View style={styles.leftIcon} pointerEvents="none">
            {leftIcon}
          </View>
        )}
        <TextInput
          ref={textInputRef}
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={Colors.placeholder}
          keyboardType={keyboardType}
          secureTextEntry={secureTextEntry && !isVisible}
          autoCapitalize={autoCapitalize}
          multiline={multiline}
          numberOfLines={numberOfLines}
          textAlignVertical={multiline ? 'top' : 'center'}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          maxLength={maxLength}
          editable={editable}
        />
        {secureTextEntry && (
          <Pressable
            onPress={() => setIsVisible(!isVisible)}
            hitSlop={10}
            style={styles.rightIcon}
          >
            <Feather
              name={isVisible ? 'eye-off' : 'eye'}
              size={18}
              color={Colors.textSecondary}
            />
          </Pressable>
        )}
      </Pressable>
    </View>
  );
};

const makeStyles = (Colors, isDark) => StyleSheet.create({
  container: {
    marginBottom: 20,
    width: '100%',
  },
  labelWrapper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    paddingHorizontal: 2,
  },
  label: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  characterCounter: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.inputBackground,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.inputBorder,
    paddingHorizontal: 14,
  },
  focusedWrapper: {
    borderColor: Colors.primary,
    backgroundColor: isDark ? Colors.card : Colors.white,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 2,
  },
  leftIcon: {
    marginRight: 12,
  },
  rightIcon: {
    marginLeft: 10,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  disabledWrapper: {
    backgroundColor: Colors.iconBox,
    borderColor: Colors.border,
    opacity: 0.7,
  },
});

export default InputField;
