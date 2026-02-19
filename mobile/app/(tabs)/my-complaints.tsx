import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, RefreshControl, Image } from 'react-native';
import api from '../../services/api';

export default function MyComplaints() {
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchComplaints = async () => {
        try {
            // NOTE: In a real app, you might want an endpoint to get ONLY the user's complaints
            // For now, getting all and filtering (or the API returns all public ones)
            // If the API returns all, we should Filter by user ID if available in context/storage
            // But assuming the API returns what's relevant or we just show all for civic transparency
            const response = await api.get('/complaints');
            setComplaints(response.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchComplaints();
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        fetchComplaints();
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Resolved': return 'green';
            case 'In Progress': return 'orange';
            default: return 'red';
        }
    };

    const renderItem = ({ item }) => (
        <View style={styles.card}>
            <Image source={{ uri: item.imageUrl }} style={styles.cardImage} />
            <View style={styles.cardContent}>
                <View style={styles.headerRow}>
                    <Text style={styles.title}>{item.category}</Text>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
                        <Text style={styles.statusText}>{item.status}</Text>
                    </View>
                </View>
                <Text style={styles.description} numberOfLines={2}>{item.description}</Text>
                {item.resolutionProofUrl && (
                    <Text style={styles.resolutionText}>View Resolution Proof</Text>
                )}
                <Text style={styles.date}>{new Date(item.createdAt).toLocaleDateString()}</Text>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            {loading ? (
                <ActivityIndicator size="large" color="#007AFF" style={{ marginTop: 20 }} />
            ) : (
                <FlatList
                    data={complaints}
                    keyExtractor={(item) => item._id}
                    renderItem={renderItem}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                    contentContainerStyle={{ padding: 10 }}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 10,
        marginBottom: 15,
        overflow: 'hidden',
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
    },
    cardImage: {
        width: '100%',
        height: 150,
    },
    cardContent: {
        padding: 15,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 5
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4
    },
    statusText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 12
    },
    description: {
        fontSize: 14,
        color: '#666',
        marginBottom: 10,
    },
    resolutionText: {
        color: 'green',
        fontWeight: 'bold',
        marginBottom: 5
    },
    date: {
        fontSize: 12,
        color: '#999',
        textAlign: 'right',
    },
});
