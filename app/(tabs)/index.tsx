import React, {
  JSX,
  useEffect,
  useMemo,
  useRef,
  useState,
  useCallback,
} from 'react';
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
  MapPinned,
  MapPinHouse,
  TextSelect,
  User,
} from 'lucide-react-native';
import { useAppStore } from '@/stores/appStore';
import { useTheme } from '@/hooks/useTheme';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { spacing, borderRadius, fontSize } from '@/constants/theme';
import { FilterOptions, Offer } from '@/types/appTypes';
import FilterModal from '@/components/HomeScreenFilter';
import { MotiView } from 'moti';
import { Skeleton } from 'moti/skeleton';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const HERO_CARD_WIDTH = SCREEN_WIDTH - 40;

const Spacer = ({ height = 16, width = 0 }) => (
  <View style={{ height, width }} />
);

export default function HomeScreen(): JSX.Element {
  const { theme, isDark } = useTheme();
  const { offers, categories, isLoading, refreshData } = useAppStore();

  const [refreshing, setRefreshing] = useState(false);
  const [filterVisible, setFilterVisible] = useState(false);
  const [activeFilters, setActiveFilters] = useState<FilterOptions | null>(
    null
  );
  const [filteredOffers, setFilteredOffers] = useState(offers);
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef(null);

  const colorMode = isDark ? 'dark' : 'light';

  useEffect(() => {
    refreshData();
  }, []);

  useEffect(() => {
    setFilteredOffers(offers);
  }, [offers]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refreshData();
    setRefreshing(false);
  }, [refreshData]);

  const featuredOffers = useMemo(
    () => offers.filter((offer) => offer.is_featured),
    [offers]
  );

  const nearYouOffers = useMemo(
    () => filteredOffers.filter((offer) => offer.isNear),
    [filteredOffers]
  );

  useEffect(() => {
    if (!isLoading && featuredOffers.length > 0) {
      const interval = setInterval(() => {
        setCurrentIndex((prevIndex) => {
          const nextIndex = (prevIndex + 1) % featuredOffers.length;
          flatListRef?.current?.scrollToOffset({
            animated: true,
            offset: (HERO_CARD_WIDTH + 20) * nextIndex,
          });
          return nextIndex;
        });
      }, 4000);

      return () => clearInterval(interval);
    }
  }, [featuredOffers.length, isLoading]);

  const handleFilterApply = useCallback(
    (filters: FilterOptions) => {
      setActiveFilters(filters);
      let filtered = [...offers];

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

      if (filters.rating) {
        filtered = filtered.filter(
          (offer: Offer) => offer.rating >= filters.rating!
        );
      }

      if (filters.sortBy === 'rating') {
        filtered.sort((a, b) => b.rating - a.rating);
      } else if (filters.sortBy === 'price_low') {
        filtered.sort((a, b) => a.discounted_price - b.discounted_price);
      } else if (filters.sortBy === 'price_high') {
        filtered.sort((a, b) => b.discounted_price - a.discounted_price);
      }

      setFilteredOffers(filtered);
    },
    [offers]
  );

  const hasActiveFilters =
    activeFilters &&
    (activeFilters.priceRange.length > 0 ||
      activeFilters.rating !== null ||
      activeFilters.deliveryTime.length > 0 ||
      activeFilters.sortBy !== 'recommended' ||
      activeFilters.cuisine.length > 0);

  const renderFeaturedHero = useCallback(
    ({ item }: { item: Offer }) => (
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
          resizeMode="cover"
        >
          <LinearGradient
            colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.5)', 'rgba(0,0,0,0.85)']}
            style={styles.heroGradient}
          >
            <View style={styles.heroDiscountBadge}>
              <Text style={styles.heroDiscountText}>
                -{item.discount_percentage}%
              </Text>
            </View>
            <Text
              style={[styles.heroTitle, { color: '#fff' }]}
              numberOfLines={2}
            >
              {item.title}
            </Text>

            <View style={styles.heroInfo}>
              <View style={styles.heroInfoItem}>
                <ChefHat color="#fff" size={18} />
                <Text
                  style={[styles.heroInfoText, { color: '#fff' }]}
                  numberOfLines={1}
                >
                  {item.restaurant.name}
                </Text>
              </View>

              <View style={styles.heroInfoItem}>
                <Star color="#FFD700" size={18} fill="#FFD700" />
                <Text style={[styles.heroInfoText, { color: '#fff' }]}>
                  {item.rating.toFixed(1)}
                </Text>
              </View>
            </View>
          </LinearGradient>
        </ImageBackground>
      </TouchableOpacity>
    ),
    [theme]
  );

  const renderCategoryChip = useCallback(
    ({ item }: { item: any }) => (
      <TouchableOpacity
        style={[
          styles.categoryChip,
          {
            backgroundColor: theme.card,
            borderColor: theme.border,
          },
        ]}
        activeOpacity={0.7}
        onPress={() => router.push(`/(tabs)/categories?categoryId=${item.id}`)}
      >
        <View style={styles.categoryChipContent}>
          <Image
            source={item.image_url}
            style={styles.categoryImage}
            resizeMode="cover"
          />
          <Text style={[styles.categoryChipText, { color: theme.text }]}>
            {item.name}
          </Text>
        </View>
      </TouchableOpacity>
    ),
    [theme]
  );

  const renderNearYouCard = useCallback(
    ({ item: offer }: { item: Offer }) => (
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
        onPress={() => router.push(`/offer-details?id=${offer.id}`)}
      >
        <Image
          source={offer.image_url}
          style={styles.nearyouImage}
          resizeMode="cover"
        />
        <LinearGradient
          colors={['transparent', 'rgba(50, 49, 49, 0.2)']}
          style={styles.nearyouGradient}
        >
          <View style={styles.nearyouBadge}>
            <Text style={styles.nearyouBadgeText}>
              -{offer.discount_percentage}%
            </Text>
          </View>
        </LinearGradient>

        <View style={styles.nearyouContent}>
          <View style={styles.nearyouHeader}>
            <Text
              style={[styles.nearyouTitle, { color: theme.text }]}
              numberOfLines={1}
            >
              {offer.title}
            </Text>
            <View
              style={[
                styles.ratingPill,
                { backgroundColor: theme.warning + '20' },
              ]}
            >
              <Star fill={theme.text} color={theme.warning} size={14} />
              <Text style={[styles.ratingPillText, { color: theme.text }]}>
                {offer.rating.toFixed(1)}
              </Text>
            </View>
          </View>

          <View style={styles.nearyouDetails}>
            <View style={styles.nearyouDetailItem}>
              <ChefHat color={theme.primary} size={16} />
              <Text
                style={[
                  styles.nearyouDetailText,
                  { color: theme.textSecondary },
                ]}
                numberOfLines={1}
              >
                {offer.restaurant.name}
              </Text>
            </View>
          </View>

          <View style={styles.nearyouFooter}>
            <View style={styles.priceRow}>
              <Text
                style={[styles.originalPrice, { color: theme.textSecondary }]}
              >
                ${offer.original_price}
              </Text>
              <Text style={[styles.discountedPrice, { color: theme.success }]}>
                ${offer.discounted_price}
              </Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    ),
    [theme]
  );

  const renderOfferCard = useCallback(
    ({ item: offer }: { item: Offer }) => (
      <TouchableOpacity
        style={[
          styles.offerCard,
          {
            backgroundColor: offer.is_featured
              ? 'rgb(230, 179, 14,0.5)'
              : theme.card,
            borderColor: theme.border,
            shadowColor: theme.shadow,
          },
        ]}
        onPress={() => router.push(`/offer-details?id=${offer.id}`)}
        activeOpacity={0.85}
      >
        <LinearGradient
          colors={
            offer.is_featured
              ? ['#FFD700', '#FFA500']
              : [theme.card, theme.card]
          } // gold gradient
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ borderRadius: 20 }}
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
            <View
              style={[styles.offerImageBadge, { backgroundColor: theme.error }]}
            >
              <Text style={styles.offerImageBadgeText}>
                -{offer.discount_percentage}%
              </Text>
            </View>
          </View>

          <View style={styles.offerCardContent}>
            <View style={styles.offerHeader}>
              <Text
                style={[styles.offerTitle, { color: theme.text }]}
                numberOfLines={2}
              >
                {offer.title}
              </Text>
            </View>

            <View style={styles.metaRow}>
              <View style={styles.metaItem}>
                <ChefHat
                  color={offer.is_featured ? theme.text : theme.primary}
                  size={14}
                />
                <Text
                  style={[
                    styles.restaurantText,
                    {
                      color: offer.is_featured
                        ? theme.text
                        : theme.textSecondary,
                    },
                  ]}
                  numberOfLines={1}
                >
                  {offer.restaurant.name}
                </Text>
              </View>
              <View style={styles.metaItem}>
                <User
                  color={offer.is_featured ? theme.text : theme.primary}
                  size={14}
                />
                <Text
                  style={[
                    styles.restaurantText,
                    {
                      color: offer.is_featured
                        ? theme.text
                        : theme.textSecondary,
                    },
                  ]}
                  numberOfLines={1}
                >
                  {offer.review_count} reviews
                </Text>
              </View>
            </View>

            <View style={styles.offerFooter}>
              <View>
                <Text
                  style={[
                    styles.originalPrice,
                    {
                      color: offer.is_featured
                        ? theme.text
                        : theme.textSecondary,
                    },
                  ]}
                >
                  ${offer.original_price.toFixed(2)}
                </Text>
                <Text
                  style={[styles.discountedPrice, { color: theme.success }]}
                >
                  ${offer.discounted_price.toFixed(2)}
                </Text>
              </View>
              <View
                style={[
                  styles.ratingContainer,
                  { backgroundColor: theme.warning + '20' },
                ]}
              >
                <Star fill={theme.text} color={theme.warning} size={12} />
                <Text style={[styles.ratingText, { color: theme.text }]}>
                  {offer.rating.toFixed(1)}
                </Text>
              </View>
            </View>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    ),
    [theme]
  );

  const keyExtractor = useCallback((item: any) => item.id, []);

  // Skeleton Components
  const HeroSkeleton = () => (
    <MotiView style={styles.heroSkeletonContainer}>
      <Skeleton
        colorMode={colorMode}
        radius={24}
        height={200}
        width={HERO_CARD_WIDTH}
      />
    </MotiView>
  );

  const CategoriesSkeleton = () => (
    <View style={styles.categorySkeletonContainer}>
      <Skeleton colorMode={colorMode} radius={20} height={56} width={130} />
      <Skeleton colorMode={colorMode} radius={20} height={56} width={140} />
    </View>
  );

  const NearYouSkeleton = () => (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.nearYouSkeletonContainer}
    >
      <View>
        <Skeleton colorMode={colorMode} radius={16} height={160} width={280} />
        <Spacer height={12} />
        <View style={{ paddingHorizontal: 12 }}>
          <Skeleton colorMode={colorMode} width={200} height={20} />
          <Spacer height={8} />
          <Skeleton colorMode={colorMode} width={150} height={16} />
          <Spacer height={8} />
          <Skeleton colorMode={colorMode} width={180} height={16} />
          <Spacer height={12} />
          <View
            style={{ flexDirection: 'row', justifyContent: 'space-between' }}
          >
            <Skeleton colorMode={colorMode} width={80} height={20} />
            <Skeleton
              colorMode={colorMode}
              width={50}
              height={24}
              radius={12}
            />
          </View>
        </View>
      </View>
      <Spacer width={16} />
      <View>
        <Skeleton colorMode={colorMode} radius={16} height={160} width={280} />
        <Spacer height={12} />
        <View style={{ paddingHorizontal: 12 }}>
          <Skeleton colorMode={colorMode} width={200} height={20} />
          <Spacer height={8} />
          <Skeleton colorMode={colorMode} width={150} height={16} />
          <Spacer height={8} />
          <Skeleton colorMode={colorMode} width={180} height={16} />
          <Spacer height={12} />
          <View
            style={{ flexDirection: 'row', justifyContent: 'space-between' }}
          >
            <Skeleton colorMode={colorMode} width={80} height={20} />
            <Skeleton
              colorMode={colorMode}
              width={50}
              height={24}
              radius={12}
            />
          </View>
        </View>
      </View>
    </ScrollView>
  );

  const OfferCardSkeleton = () => (
    <View>
      <View style={{ alignItems: 'center', marginBottom: 16 }}>
        <Skeleton
          colorMode={colorMode}
          radius="round"
          height={130}
          width={130}
        />
      </View>
      <Skeleton colorMode={colorMode} width="80%" height={18} />
      <Spacer height={8} />
      <Skeleton colorMode={colorMode} width="60%" height={14} />
      <Spacer height={12} />
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Skeleton colorMode={colorMode} width={60} height={20} />
        <Skeleton colorMode={colorMode} width={50} height={24} radius={12} />
      </View>
    </View>
  );

  const OfferGridSkeleton = () => (
    <View style={styles.offerGrid}>
      <View style={styles.offerGridItem}>
        <OfferCardSkeleton />
      </View>
      <View style={styles.offerGridItem}>
        <OfferCardSkeleton />
      </View>
      <View style={styles.offerGridItem}>
        <OfferCardSkeleton />
      </View>
      <View style={styles.offerGridItem}>
        <OfferCardSkeleton />
      </View>
    </View>
  );

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      <LinearGradient
        style={styles.mainGradient}
        colors={[theme.background, theme.backgroundSecondary]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View
              style={[
                styles.avatarContainer,
                { backgroundColor: theme.border },
              ]}
            >
              <MapPinned color={theme.primary} size={28} />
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
                backgroundColor: theme.card,
                borderColor: theme.border,
              },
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
            ]}
            onPress={() => setFilterVisible(true)}
          >
            <Filter
              color={hasActiveFilters ? '#fff' : theme.textSecondary}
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
          {/* Featured Offers Section */}
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleContainer}>
              <Sparkles color={theme.primary} size={24} />
              <Text style={[styles.sectionTitle, { color: theme.text }]}>
                Featured Offers
              </Text>
            </View>
          </View>

          {isLoading ? (
            <HeroSkeleton />
          ) : (
            <FlatList
              ref={flatListRef}
              data={featuredOffers}
              keyExtractor={keyExtractor}
              renderItem={renderFeaturedHero}
              contentContainerStyle={styles.featuredOffersList}
              horizontal
              showsHorizontalScrollIndicator={false}
              pagingEnabled
              snapToInterval={HERO_CARD_WIDTH + 20}
              decelerationRate="fast"
              getItemLayout={(data, index) => ({
                length: HERO_CARD_WIDTH + 20,
                offset: (HERO_CARD_WIDTH + 20) * index,
                index,
              })}
            />
          )}

          {/* Categories Section */}
          {isLoading ? (
            <CategoriesSkeleton />
          ) : (
            <FlatList
              data={categories}
              renderItem={renderCategoryChip}
              keyExtractor={keyExtractor}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoryChipsList}
            />
          )}

          {/* Popular Near You Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleContainer}>
                <MapPinHouse color={theme.primary} size={24} />
                <Text style={[styles.sectionTitle, { color: theme.text }]}>
                  Popular Near You
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => router.push('/(tabs)/categories')}
              >
                <Text style={[styles.seeAllText, { color: theme.primary }]}>
                  See All →
                </Text>
              </TouchableOpacity>
            </View>

            {isLoading ? (
              <NearYouSkeleton />
            ) : (
              <FlatList
                data={nearYouOffers}
                keyExtractor={keyExtractor}
                renderItem={renderNearYouCard}
                contentContainerStyle={styles.nearYouOffersList}
                horizontal
                showsHorizontalScrollIndicator={false}
              />
            )}
          </View>

          {/* Latest Offers Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleContainer}>
                <TrendingUp color={theme.primary} size={24} />
                <Text style={[styles.sectionTitle, { color: theme.text }]}>
                  Latest Offers
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => router.push('/(tabs)/categories')}
              >
                <Text style={[styles.seeAllText, { color: theme.primary }]}>
                  See All →
                </Text>
              </TouchableOpacity>
            </View>

            {isLoading ? (
              <OfferGridSkeleton />
            ) : (
              <View style={styles.offerGrid}>
                {filteredOffers
                  .sort(
                    (a, b) => (b.is_featured ? 1 : 0) - (a.is_featured ? 1 : 0)
                  )
                  .map((offer: Offer) => (
                    <View key={offer.id} style={styles.offerGridItem}>
                      {renderOfferCard({ item: offer })}
                    </View>
                  ))}
              </View>
            )}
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
  mainGradient: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
  },
  headerButton: {
    width: 50,
    height: 50,
    borderRadius: borderRadius.xl,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  avatarContainer: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    gap: spacing.sm,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    height: 50,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    gap: spacing.sm,
  },
  searchPlaceholder: {
    fontSize: fontSize.base,
    fontFamily: 'Inter-Regular',
    flex: 1,
  },
  greeting: {
    fontSize: fontSize.base,
    fontFamily: 'Inter-SemiBold',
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
    borderWidth: 1,
  },
  notificationDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  heroCard: {
    marginHorizontal: 10,
    borderRadius: 24,
    overflow: 'hidden',
    height: 200,
    width: HERO_CARD_WIDTH,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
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
    padding: 20,
    justifyContent: 'flex-end',
    minHeight: 120,
  },
  heroDiscountBadge: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: '#FF3B30',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  heroDiscountText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 12,
  },
  heroInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 16,
  },
  heroInfoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  heroInfoText: {
    fontSize: 14,
    fontWeight: '600',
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
    marginTop: spacing.sm,
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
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
    paddingHorizontal: spacing.sm,
    marginBottom: spacing.md,
  },
  nearYouOffersList: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  categoryChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    borderWidth: 1,
  },
  categoryChipContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  categoryImage: {
    width: 40,
    height: 40,
    borderRadius: 12,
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
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
    marginTop: 70,
  },
  nearyouCard: {
    width: 280,
    overflow: 'hidden',
    borderWidth: 1,
    borderRadius: 16,
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  nearyouImage: {
    width: '100%',
    height: 160,
  },
  nearyouGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 160,
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    padding: 12,
  },
  nearyouBadge: {
    backgroundColor: '#FF3B30',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  nearyouBadgeText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },
  nearyouContent: {
    padding: 14,
  },
  nearyouHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  nearyouTitle: {
    fontSize: 17,
    fontWeight: '700',
    flex: 1,
    marginRight: 8,
  },
  ratingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  ratingPillText: {
    fontSize: 13,
    fontWeight: '600',
  },
  nearyouDetails: {
    marginBottom: 10,
  },
  nearyouDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  nearyouDetailText: {
    fontSize: 13,
    fontWeight: '500',
    flex: 1,
  },
  nearyouFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  imageContainer: {
    position: 'absolute',
    top: -65,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 10,
  },
  offerImage: {
    width: 130,
    height: 130,
    borderRadius: 65,
    borderWidth: 4,
  },
  offerImageBadge: {
    position: 'absolute',
    top: 0,
    right: '28%',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  offerImageBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  offerCardContent: {
    padding: spacing.md,
    paddingTop: 70,
    gap: 8,
  },
  offerHeader: {
    marginBottom: 4,
  },
  offerTitle: {
    fontSize: fontSize.base,
    fontFamily: 'Inter-Bold',
    minHeight: 40,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  ratingText: {
    fontSize: 13,
    fontWeight: '600',
  },
  metaRow: {
    marginBottom: 4,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  restaurantText: {
    fontSize: fontSize.xs,
    fontFamily: 'Inter-Medium',
    flex: 1,
  },
  offerFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  originalPrice: {
    fontSize: fontSize.xs,
    fontFamily: 'Inter-Regular',
    textDecorationLine: 'line-through',
  },
  discountedPrice: {
    fontSize: fontSize.lg,
    fontFamily: 'Inter-Bold',
  },
  // Skeleton Styles
  heroSkeletonContainer: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  heroSkeleton: {
    width: '100%',
  },
  categorySkeletonContainer: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  categorySkeleton: {
    flexDirection: 'row',
  },
  nearYouSkeletonContainer: {
    paddingHorizontal: spacing.lg,
  },
  nearYouSkeleton: {
    flexDirection: 'row',
  },
  offerGridSkeleton: {
    paddingHorizontal: spacing.lg,
  },
  gridSkeletonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
});
