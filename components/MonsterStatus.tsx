// components/MonsterStatus.tsx
import React from 'react';
import { View, Image, Text, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../utils/theme';

interface MonsterStatusProps {
    angerLevel: number;
}

const { width } = Dimensions.get('window');

export function MonsterStatus({angerLevel}: MonsterStatusProps) {
    const safeAngerLevel = Math.min(Math.max(angerLevel, 0), 100);
    const isAngry = safeAngerLevel >= 50;
    const barWidth = `${safeAngerLevel}%`;

    const currentGradient = (isAngry ? theme.colors.dangerGradient : theme.colors.primaryGradient) as unknown as string[];

    return (
        <View style={styles.container}>
            <View style={styles.imageWrapper}>
                <Image
                    source={
                        isAngry
                            ? require('../assets/images/panikerteblur.png')
                            : require('../assets/images/snozoopor.png')
                    }
                    style={styles.image}
                    resizeMode="contain"
                />
            </View>

            <View style={styles.card}>
                <Text style={styles.barText}>Canavarın Öfke Seviyesi: %{safeAngerLevel}</Text>
                <View style={styles.barBackground}>
                    <LinearGradient
                        colors={currentGradient as [string, string, ...string[]]}
                        start={{x: 0.0, y: 0.0}}
                        end={{x: 1.0, y: 0.0}}
                        style={[styles.barFill, {width: barWidth as any}]}
                    />
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { alignItems: 'center', marginVertical: 15, width: '100%' },
    imageWrapper: {
        backgroundColor: theme.colors.cardBackground,
        padding: 10,
        borderRadius: 30,
        borderWidth: 1,
        borderColor: theme.colors.border,
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
    },
    image: { width: width * 0.45, height: width * 0.45 },
    card: {
        width: '90%',
        backgroundColor: theme.colors.cardBackground,
        borderRadius: 16,
        padding: 15,
        marginTop: 15,
        borderWidth: 1,
        borderColor: theme.colors.border,
    },
    barText: { fontSize: 14, color: theme.colors.text, fontWeight: '700', marginBottom: 8, textAlign: 'center' },
    barBackground: { height: 12, backgroundColor: '#0F172A', borderRadius: 6, overflow: 'hidden' },
    barFill: { height: '100%', borderRadius: 6 },
});