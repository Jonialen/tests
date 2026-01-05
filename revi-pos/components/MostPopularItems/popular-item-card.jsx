import { Colors } from '@/constants/theme';
import { Image, StyleSheet, Text, View, useColorScheme } from 'react-native';

/**
 * Componente PopularItemCard
 * Muestra una tarjeta con la información de un artículo popular
 * @param {Object} props
 * @param {Object} props.item - Datos del item
 * @param {string} props.index - Índice del item (para ranking)
 */
export function PopularItemCard({ item, index}) {
    const colorScheme = useColorScheme() ?? 'light';
    const theme = Colors[colorScheme];

    return (
        <View
            style={[
                styles.card,
                {
                    backgroundColor: theme.background,
                    borderColor: theme.icon + '20',
                },
            ]}
        >
            {/* Número de Ranking */}
            <View
                style={[
                    styles.rankingBadge,
                    { backgroundColor: theme.icon + '15', borderColor: theme.icon + '30'},
                ]}
            >
                <Text style={[styles.rankingText,  {color: theme.text}]}>
                    {index + 1}
                </Text>
            </View>

            {/* Imagen */}
            <View style={styles.imageContainer}>
                <Image 
                    source={{ uri: item.thumb }}
                    style={styles.image}
                    resizeMode='cover'
                />
            </View>

            {/* Contenido */}
            <View style={styles.content}>
                <Text
                    style={[styles.itemName, { color: theme.text }]}
                    numberOfLines={1}
                    ellipsizeMode='tail'
                >
                    { item.name }
                </Text>

                <View style={styles.categoryCointainer}>
                    <View
                        style={[
                            styles.categoryBadge,
                            { backgroundColor: theme.icon + '10', borderColor: theme.icon + '20'},
                        ]}
                    >
                        <Text style={[styles.categoryText, { color: theme.icon }]}>
                            { item.category_name }
                        </Text>
                    </View>
                </View>

                <Text style={[styles.price,  { color: theme.text }]}>
                    { item.currency_price }
                </Text>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderRadius: 12,
        borderWidth: 1,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    rankingBadge: {
        width: 40,
        height: 40,
        borderRadius: 8,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    rankingText: {
        fontSize: 18,
        fontWeigth: '700',
    },
    imageContainer: {
        width: 64,
        height: 64,
        borderRadius: 8,
        overflow: 'hidden',
        marginRight: 12,
        backgroundColor: '#F3F4F6',
    },
    image: {
        width: '100%',
        height: '100%',
    },
    content: {
        flex: 1,
        minWidth: 0,
    },
    itemName: {
        fontSize: 14,
        fontWeight: '700',
        marginBottom: 4,
        textTransform: 'capitalize',
    },
    categoryContainer: {
        marginBottom: 4,
    },
    categoryBadge: {
        alignSelf: 'flex-start',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
        borderWidth: 1,
    },
    categoryText: {
        fontSize: 11,
        fontWeight: '500',
    },
    price: {
        fontSize: 16,
        fontWeight: '700',
        marginTop: 4,
    }
})