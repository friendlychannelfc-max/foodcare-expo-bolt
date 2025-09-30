import React, { JSX, useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  FlatList,
  RefreshControl,
  ImageBackground,
  Dimensions,
} from 'react-native';
import { router } from 'expo-router';
import {
  Star,
  Search,
  Bell,
  Filter,
  TrendingUp,
  ChefHat,
  Sparkles,
  User,
  Route,
  MapPinned,
  MapPinHouse,
  TextSelect,
} from 'lucide-react-native';
import { useAppStore } from '@/stores/appStore';
import { useTheme } from '@/hooks/useTheme';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { spacing, borderRadius, fontSize, shadows } from '@/constants/theme';
import { FilterOptions, Offer } from '@/types/appTypes';
import FilterModal from '@/components/HomeScreenFilter';

export default function HomeScreen(): JSX.Element {
  const { theme } = useTheme();
  const {
    offers,
    categories,
    isLoading,
    error,
    fetchCategories,
    fetchOffers,
    refreshData,
  } = useAppStore();

  const [refreshing, setRefreshing] = useState(false);
  const [filterVisible, setFilterVisible] = useState(false);
  const [activeFilters, setActiveFilters] = useState<FilterOptions | null>(
    null
  );
  const [filteredOffers, setFilteredOffers] = useState(offers);

  useEffect(() => {
    refreshData();
  }, []);

  useEffect(() => {
    setFilteredOffers(offers);
  }, [offers]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshData();
    setRefreshing(false);
  };
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef(null);

  const featuredOffers = useMemo(
    () => offers.filter((offer) => offer.is_featured),
    [offers]
  );

  const autoRotate = () => {
    const nextIndex = (currentIndex + 1) % featuredOffers.length;

    if (nextIndex >= 0 && nextIndex < featuredOffers.length) {
      const nextItemOffset = (Dimensions.get('window').width + 10) * nextIndex;
      flatListRef?.current?.scrollToOffset({
        animated: true,
        offset: nextItemOffset,
      });
      setCurrentIndex(nextIndex);
    } else {
      setCurrentIndex(0);
    }
  };

  useEffect(() => {
    const interval = setInterval(autoRotate, 4000);

    return () => clearInterval(interval);
  }, [currentIndex]);

  const handleFilterApply = (filters: FilterOptions) => {
    setActiveFilters(filters);
    // Apply filters to offers
    let filtered = [...offers];

    // Filter by price range
    if (filters.priceRange.length > 0) {
      filtered = filtered.filter((offer: Offer) => {
        const price = offer.discounted_price;
        return filters.priceRange.some((range) => {
          if (range === '$') return price < 10;
          if (range === '$$') return price >= 10 && price < 20;
          if (range === '$$$') return price >= 20 && price < 30;
          if (range === '$$$$') return price >= 30;
          return false;
        });
      });
    }

    // Filter by rating
    if (filters.rating) {
      filtered = filtered.filter(
        (offer: Offer) => offer.rating >= filters.rating!
      );
    }

    // Sort
    if (filters.sortBy === 'rating') {
      filtered.sort((a, b) => b.rating - a.rating);
    } else if (filters.sortBy === 'price_low') {
      filtered.sort((a, b) => a.discounted_price - b.discounted_price);
    } else if (filters.sortBy === 'price_high') {
      filtered.sort((a, b) => b.discounted_price - a.discounted_price);
    }

    setFilteredOffers(filtered);
  };

  const hasActiveFilters =
    activeFilters &&
    (activeFilters.priceRange.length > 0 ||
      activeFilters.rating !== null ||
      activeFilters.deliveryTime.length > 0 ||
      activeFilters.sortBy !== 'recommended' ||
      activeFilters.cuisine.length > 0);

  const renderFeaturedHero = ({ item }: { item: Offer }) => (
    <TouchableOpacity
      style={[
        styles.heroCard,
        {
          backgroundColor: theme.card,
          borderColor: theme.border,
          shadowColor: theme.shadow,
        },
      ]}
      onPress={() => router.push(`/offer-details?id=${item.id}`)}
      activeOpacity={0.9}
    >
      <ImageBackground
        source={item.image_url}
        style={styles.heroBackground}
        imageStyle={styles.heroBackgroundImage}
      >
        <LinearGradient
          colors={['rgba(0,0,0,0.1)', 'rgba(0,0,0,0.6)', 'rgba(0,0,0,0.9)']}
          style={styles.heroGradient}
        >
          <Text
            style={[styles.heroTitle, { color: theme.primary }]}
            numberOfLines={1}
          >
            {item.title}
          </Text>

          <View style={styles.heroInfo}>
            <View style={styles.heroInfoItem}>
              <ChefHat color={theme.primary} size={16} />
              <Text
                style={[styles.heroInfoText, { color: theme.primary }]}
                numberOfLines={1}
              >
                {item.restaurant.name}
              </Text>
            </View>

            <View style={styles.heroInfoItem}>
              <Star color={theme.primary} size={16} fill={theme.primary} />
              <Text style={[styles.heroInfoText, { color: theme.primary }]}>
                {item.restaurant.cuisine_type}
              </Text>
            </View>
          </View>
        </LinearGradient>
      </ImageBackground>
    </TouchableOpacity>
  );

  const renderCategoryChip = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={[
        styles.categoryChip,
        { backgroundColor: theme.card, borderColor: theme.border },
        item.name === 'Pizza' && {
          backgroundColor: theme.primary,
          borderColor: theme.primary,
        },
      ]}
      activeOpacity={0.7}
      onPress={() => router.push(`/(tabs)/categories?category=${item.id}`)}
    >
      <View style={styles.categoryChipContent}>
        <Image
          source={item.image_url}
          style={styles.categoryImage}
          resizeMode="cover"
        />
        <Text
          style={[
            styles.categoryChipText,
            { color: theme.text },
            item.name === 'Dinner' && { color: theme.background },
          ]}
        >
          {item.name}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderNearYouCard = ({ item: offer }: { item: Offer }) => (
    <TouchableOpacity
      style={[
        styles.nearyouCard,
        {
          borderColor: theme.border,
          backgroundColor: theme.card,
          shadowColor: theme.shadow,
        },
      ]}
      activeOpacity={0.85}
    >
      <Image
        source={offer.image_url}
        style={styles.nearyouImage}
        resizeMode="cover"
      />

      <View style={styles.nearyouContent}>
        <View style={styles.nearyouHeader}>
          <Text
            style={[styles.nearyouTitle, { color: theme.text }]}
            numberOfLines={1}
          >
            {offer.title}
          </Text>
          <Text
            style={[styles.discountBadge, { backgroundColor: theme.success }]}
          >
            -{offer.discount_percentage}%
          </Text>
        </View>

        <View style={styles.nearyouDetails}>
          <View style={styles.nearyouDetailItem}>
            <ChefHat color={theme.primary} size={20} />
            <Text
              style={[styles.nearyouDetailText, { color: theme.textSecondary }]}
            >
              {offer.restaurant.name}
            </Text>
          </View>
          <View style={styles.nearyouDetailItem}>
            <Route color={theme.primary} size={20} />
            <Text
              style={[styles.nearyouDetailText, { color: theme.textSecondary }]}
            >
              {offer.restaurant.address}
            </Text>
          </View>
          <View style={styles.nearyouDetailItem}>
            <TextSelect color={theme.primary} size={20} />
            <Text
              style={[styles.nearyouDetailText, { color: theme.textSecondary }]}
            >
              {offer.description}
            </Text>
          </View>
        </View>

        <View style={styles.nearyouFooter}>
          <View>
            <Text
              style={[styles.originalPrice, { color: theme.textSecondary }]}
            >
              ${offer.original_price}
            </Text>
            <Text style={[styles.discountedPrice, { color: theme.success }]}>
              ${offer.discounted_price}
            </Text>
          </View>

          <View
            style={[styles.ratingContainer, { backgroundColor: theme.border }]}
          >
            <Star fill={theme.warning} strokeWidth={1} width={14} height={14} />
            <Text style={[styles.ratingText, { color: theme.text }]}>
              {offer.rating.toFixed(1)}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderOfferCard = ({ item: offer }: { item: Offer }) => (
    <TouchableOpacity
      style={[
        styles.offerCard,
        {
          backgroundColor: theme.card,
          borderColor: theme.border,
          shadowColor: theme.shadow,
        },
      ]}
      onPress={() => router.push(`/offer-details?id=${offer.id}`)}
      activeOpacity={0.85}
    >
      <View style={styles.imageContainer}>
        <Image
          source={offer.image_url}
          style={[
            styles.offerImage,
            {
              borderColor: theme.inputBorder,
              backgroundColor: theme.card,
            },
          ]}
          resizeMode="cover"
        />
      </View>

      <View style={styles.offerCardContent}>
        <View style={styles.offerHeader}>
          <Text
            style={[styles.offerTitle, { color: theme.text }]}
            numberOfLines={1}
          >
            {offer.title}
          </Text>
        </View>
        <View style={styles.ratingContainer}>
          <Star color={theme.primary} size={12} fill={theme.primary} />
          <Text style={[styles.ratingText, { color: theme.primary }]}>
            {offer.rating} |{' '}
            <User color={theme.primary} size={12} fill={theme.primary} />{' '}
            {offer.review_count}
          </Text>
        </View>

        <View style={styles.metaItem}>
          <ChefHat color={theme.primary} size={12} fill={theme.primary} />
          <Text style={[styles.restaurantText, { color: theme.textSecondary }]}>
            {offer.restaurant.name}
          </Text>
        </View>

        <View style={styles.offerFooter}>
          <View style={styles.priceContainer}>
            <Text
              style={[styles.originalPrice, { color: theme.textSecondary }]}
            >
              ${offer.original_price.toFixed(2)}
            </Text>
            <Text style={[styles.discountedPrice, { color: theme.text }]}>
              ${offer.discounted_price.toFixed(2)}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      <LinearGradient
        style={styles.scrollView}
        colors={[theme.background, theme.backgroundSecondary]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.avatarContainer}>
              <MapPinned color={theme.primary} size={35} />
            </View>
            <View>
              <Text style={[styles.greeting, { color: theme.text }]}>
                Deliver To
              </Text>
              <Text
                style={[styles.subGreeting, { color: theme.textSecondary }]}
              >
                Beirut, Hart Hreik
              </Text>
            </View>
          </View>
          <TouchableOpacity
            style={[
              styles.notificationButton,
              { borderColor: theme.border, backgroundColor: theme.card },
            ]}
            onPress={() => router.push('/notifications')}
          >
            <Bell color={theme.textSecondary} size={22} />
            <View
              style={[styles.notificationDot, { backgroundColor: theme.error }]}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.searchContainer}>
          <TouchableOpacity
            style={[
              styles.searchBar,
              {
                backgroundColor: theme.background,
                opacity: 0.4,
                borderColor: theme.border,
              },
              shadows.sm,
            ]}
            onPress={() => router.push('/search')}
            activeOpacity={0.7}
          >
            <Search color={theme.textSecondary} size={20} />
            <Text
              style={[styles.searchPlaceholder, { color: theme.textSecondary }]}
            >
              Search for food, restaurants...
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.headerButton,
              {
                backgroundColor: hasActiveFilters ? theme.primary : theme.card,
                borderColor: hasActiveFilters ? theme.primary : theme.border,
              },
              shadows.sm,
            ]}
            onPress={() => setFilterVisible(true)}
          >
            <Filter
              color={hasActiveFilters ? theme.text : theme.textSecondary}
              size={20}
            />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={theme.primary}
              colors={[theme.primary]}
            />
          }
        >
          <FlatList
            data={categories}
            renderItem={renderCategoryChip}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryChipsList}
          />
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleContainer}>
              <Sparkles color={theme.primary} />
              <Text style={[styles.sectionTitle, { color: theme.text }]}>
                Featured Offers
              </Text>
            </View>
          </View>
          <FlatList
            ref={flatListRef}
            data={featuredOffers}
            keyExtractor={(item) => item.id}
            renderItem={renderFeaturedHero}
            contentContainerStyle={styles.featuredOffersList}
            horizontal
            showsHorizontalScrollIndicator={false}
            pagingEnabled={true}
            snapToInterval={Dimensions.get('window').width}
            decelerationRate="fast"
          />

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleContainer}>
                <MapPinHouse color={theme.primary} />
                <Text style={[styles.sectionTitle, { color: theme.text }]}>
                  Popular Near You
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => router.push('/(tabs)/categories')}
              >
                <Text
                  style={[styles.seeAllText, { color: theme.textSecondary }]}
                >
                  See All
                </Text>
              </TouchableOpacity>
            </View>

            <FlatList
              data={filteredOffers.filter((offer) => offer.isNear)}
              keyExtractor={(item) => item.id}
              renderItem={renderNearYouCard}
              contentContainerStyle={styles.nearYouOffersList}
              horizontal
              showsHorizontalScrollIndicator={false}
            />
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleContainer}>
                <TrendingUp color={theme.primary} />
                <Text style={[styles.sectionTitle, { color: theme.text }]}>
                  Latest Offers
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => router.push('/(tabs)/categories')}
              >
                <Text
                  style={[styles.seeAllText, { color: theme.textSecondary }]}
                >
                  See All
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.offerGrid}>
              {filteredOffers.map((offer: Offer) => (
                <View key={offer.id} style={styles.offerGridItem}>
                  {renderOfferCard({ item: offer })}
                </View>
              ))}
            </View>
          </View>
        </ScrollView>
      </LinearGradient>
      <FilterModal
        visible={filterVisible}
        onClose={() => setFilterVisible(false)}
        onApply={handleFilterApply}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    position: 'fixed',
    top: 0,
    right: 0,
    left: 0,
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.lg,
  },
  headerButton: {
    width: 50,
    height: 50,
    borderRadius: borderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    position: 'relative',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  avatarContainer: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    overflow: 'hidden',
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: 350,
    marginHorizontal: 'auto',
    gap: 7,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 300,
    height: 50,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.xl,
    borderWidth: 2,
    gap: spacing.md,
  },
  searchPlaceholder: {
    fontSize: fontSize.base,
    fontFamily: 'Inter-Regular',
    height: 25,
    flex: 1,
  },
  greeting: {
    fontSize: fontSize.lg,
    fontFamily: 'Inter-Bold',
  },
  subGreeting: {
    fontSize: fontSize.sm,
    fontFamily: 'Inter-Regular',
    marginTop: 2,
  },
  notificationButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    borderWidth: 1,
  },
  notificationDot: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  heroCard: {
    marginHorizontal: spacing.xl,
    marginBottom: spacing.xl,
    borderRadius: 24,
    overflow: 'hidden',
    height: 200,
    width: 350,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  heroBackground: {
    width: '100%',
    height: '100%',
    justifyContent: 'flex-end',
  },
  heroBackgroundImage: {
    borderRadius: 24,
  },
  heroGradient: {
    padding: 16,
    borderRadius: 20,
    flexDirection: 'column',
    justifyContent: 'flex-end',
  },
  heroTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
  },
  heroInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 14,
  },
  heroInfoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  heroInfoText: {
    fontSize: 13,
    fontWeight: '500',
  },
  section: {
    paddingBottom: spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  sectionTitle: {
    fontSize: fontSize.xl,
    fontFamily: 'Inter-Bold',
  },
  seeAllText: {
    fontSize: fontSize.sm,
    fontFamily: 'Inter-SemiBold',
  },
  categoryChipsList: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  featuredOffersList: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  nearYouOffersList: {
    gap: spacing.md,
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  categoryChip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    borderRadius: 20,
    borderWidth: 1,
  },
  categoryChipContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  categoryImage: {
    width: 40,
    height: 40,
    borderRadius: 15,
  },
  categoryChipText: {
    fontSize: fontSize.sm,
    fontFamily: 'Inter-SemiBold',
  },
  offerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  offerGridItem: {
    width: '47.5%',
  },
  offerCard: {
    borderRadius: 20,
    overflow: 'visible',
    borderWidth: 1,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
    marginTop: 75,
  },
  nearyouCard: {
    width: 250,
    overflow: 'hidden',
    borderWidth: 2,
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
    marginVertical: 10,
    borderRadius: borderRadius.lg,
  },
  nearyouImage: {
    width: '100%',
    height: 160,
  },
  nearyouContent: {
    padding: 12,
  },
  nearyouHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  nearyouTitle: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  discountBadge: {
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 12,
    fontWeight: '700',
    color: '#fff',
    fontSize: 12,
  },
  nearyouDetails: {
    marginBottom: 8,
    gap: 5,
  },
  nearyouDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  nearyouDetailText: {
    fontSize: 13,
    fontWeight: '500',
  },
  nearyouFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  imageContainer: {
    position: 'absolute',
    top: -75,
    left: 0,
    right: 0,
    shadowOffset: { width: 0, height: 20 },
    alignItems: 'center',
    zIndex: 10,
  },
  offerImage: {
    width: 130,
    height: 130,
    borderRadius: 55,
    borderWidth: 1,
  },
  offerCardContent: {
    padding: spacing.md,
    paddingTop: 60,
    gap: 8,
  },
  offerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  offerTitle: {
    fontSize: fontSize.base,
    fontFamily: 'Inter-Bold',
    flex: 1,
    marginRight: spacing.sm,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 15,
  },
  ratingText: {
    fontSize: 13,
    fontWeight: '600',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  restaurantText: {
    fontSize: fontSize.xs,
    fontFamily: 'Inter-SemiBold',
  },
  offerFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  originalPrice: {
    fontSize: fontSize.xs,
    fontFamily: 'Inter-Regular',
    textDecorationLine: 'line-through',
  },
  discountedPrice: {
    fontSize: fontSize.base,
    fontFamily: 'Inter-Bold',
  },
});
