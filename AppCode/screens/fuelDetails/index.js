import React, { useMemo, useState, useEffect } from 'react'
import {
    View,
    Text,
    SafeAreaView,
    TouchableOpacity,
    FlatList,
    StyleSheet,
    ActivityIndicator,
    Platform,
    StatusBar
} from 'react-native'
import moment from 'moment'
import { useSelector, useDispatch } from 'react-redux'
import { useNavigation, useRoute } from '@react-navigation/native'
import { getFuelDetailsData } from '../../store/actions/fuelDeatilActions/index' // adjust path


export default function FuelDetail() {
    const navigation = useNavigation()
    const route = useRoute()
    const { vehId } = route.params

    const { fuelDeatilsData, isLoading } = useSelector(({ fuelDetails }) => fuelDetails)
    const fuelPrice = useSelector(({ auth }) => auth.fuelPrice)

    const summery = fuelDeatilsData?.Summery?.[0] || {}

    const fuelUsed = Number(summery?.fuel_used) || 0
    const totalMileage = Number(summery?.total_mileage) || 0
    const fuelAvg = fuelUsed > 0 ? (totalMileage / fuelUsed).toFixed(1) : '0.0'

    /* ---------- DATE LIST ---------- */
    const dates = useMemo(() => {
        return Array.from({ length: 7 }).map((_, i) =>
            moment().subtract(i, 'days')
        )
    }, [])

    const [selectedDate, setSelectedDate] = useState(dates[0].format('YYYY-MM-DD'))

    const dispatch = useDispatch()

    useEffect(() => {
        if (!vehId || !selectedDate) return

        const dateTimeFrom = moment(selectedDate)
            .startOf('day')
            .format('YYYY-MM-DD%20HH:mm:ss')

        const dateTimeTo = moment(selectedDate)
            .endOf('day')
            .format('YYYY-MM-DD%20HH:mm:ss')

        dispatch(
            getFuelDetailsData({
                vehId,
                dateTimeFrom,
                dateTimeTo
            })
        )
    }, [selectedDate, vehId])


    const parseTimeToHours = (timeStr) => {
        if (!timeStr) return 0
        const [hours, minutes] = timeStr.split(':').map(Number)
        return hours + minutes / 60
    }

    const idleHours = parseTimeToHours(summery?.idleTime)
    const driveHours = parseTimeToHours(summery?.driveTime)

    // Avoid division by zero
    const activeHours = idleHours + driveHours
    const idleFraction = activeHours > 0 ? idleHours / activeHours : 0

    // Fuel wastage in liters
    const fuelWastage = (fuelUsed * idleFraction).toFixed(2)

    // Cost of wastage
    const wastageCost = (fuelWastage * fuelPrice).toFixed(0)



    const fuelCost = Math.round(Number(summery?.fuel_cost) || 0)
    const tripMileage = Number(summery?.trip_mileage).toFixed(1) || '0.0'


    return (
        <SafeAreaView style={styles.container}>

            {/* ---------- HEADER ---------- */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Text style={styles.backArrow}>‹</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Daily Activity Summary</Text>
            </View>

            {/* ---------- DATE SELECTOR ---------- */}
            <FlatList
                horizontal
                showsHorizontalScrollIndicator={false}
                data={dates}
                keyExtractor={(item) => item.format('YYYY-MM-DD')}
                contentContainerStyle={styles.dateList}
                renderItem={({ item }) => {
                    const dateKey = item.format('YYYY-MM-DD')
                    const isActive = dateKey === selectedDate

                    return (
                        <TouchableOpacity
                            onPress={() => setSelectedDate(dateKey)}
                            style={[
                                styles.dateBox,
                                isActive && styles.dateActive
                            ]}
                        >
                            <Text style={styles.dateDay}>{item.format('DD')}</Text>
                            <Text style={styles.dateMonth}>{item.format('MMM')}</Text>
                            <Text style={styles.dateYear}>{item.format('YY')}</Text>
                        </TouchableOpacity>
                    )
                }}
            />

            {/* ---------- LOADER AFTER FLATLIST ---------- */}
            {isLoading ? (
                <View style={styles.loader}>
                    <ActivityIndicator size="large" color="#007AFF" />
                </View>
            ) : (
                <>
                    <View>
                        <Text style={styles.sectionTitle}>Fuel Usage</Text>
                        <View style={styles.fuelRow}>
                            {/* Left Big */}
                            <View style={styles.fuelBig}>
                                <Text style={styles.cardLabel}>Fuel Used</Text>
                                <Text style={styles.bigValue}>{fuelUsed}</Text>
                                <Text style={styles.unit}>Liter</Text>
                                <Text style={styles.avgmileage}>
                                    Fuel Avg. <Text style={{ fontSize: 16, fontWeight: '800' }}>{`${fuelAvg} KM/L`}</Text>
                                </Text>
                            </View>

                            {/* Right Stats */}
                            <View style={styles.fuelRight}>
                                <Stat label="Fuel Price" value={`${fuelPrice} PKR`} />
                                <Stat label="Fuel Cost" value={`${fuelCost} PKR`} />
                                <Stat label="Distance" value={`${tripMileage} km`} />
                            </View>
                        </View>
                    </View>

                    {/* ---------- SUMMARY ---------- */}
                    <Text style={styles.sectionTitle}>Summary</Text>

                    <View style={styles.summaryRow}>
                        <SummaryBox
                            title="Idle Wastage"
                            value={`${fuelWastage} L`}
                            sub={`Cost  ${wastageCost} PKR`}
                        />
                        <SummaryBox
                            title="Trips"
                            value={summery?.trip_count || 0}
                        />
                        <SummaryBox
                            title="Top Speed"
                            value={summery?.max_speed || 0}
                        />
                    </View>

                    {/* ---------- TIME BREAKDOWN ---------- */}
                    <Text style={styles.sectionTitle}>Time Breakdown</Text>

                    <ProgressRow label="Parked Duration" value={summery?.parkTime} progress={0.75} color="#FFA500" />
                    <ProgressRow label="Drive Time" value={summery?.driveTime} progress={0.25} color="#00FF00" />
                    <ProgressRow label="Idle Time" value={summery?.idleTime} progress={0.15} color="#007AFF" />

                </>
            )}
        </SafeAreaView>
    )
}

/* ---------- SMALL COMPONENTS ---------- */

const Stat = ({ label, value }) => (
    <View style={styles.statBox}>
        <Text style={styles.statLabel}>{label}</Text>
        <Text style={styles.statValue}>{value}</Text>
    </View>
)

const SummaryBox = ({ title, value, sub }) => (
    <View style={styles.summaryBox}>
        <Text style={styles.summaryTitle}>{title}</Text>
        <Text style={styles.summaryValue}>{value}</Text>
        {sub && (
            <Text style={styles.summarySub}>
                {' '}
                <Text style={{ fontWeight: '600', fontSize: 12 }}>
                    {sub}
                </Text>
            </Text>
        )}
    </View>
)

const ProgressRow = ({ label, value, progress, color }) => (
    <View style={styles.progressRow}>
        <View style={styles.progressHeader}>
            <Text>{label}</Text>
            <Text>{value}</Text>
        </View>
        <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${progress * 100}%`, backgroundColor: color }]} />
        </View>
    </View>
)

/* ---------- STYLES ---------- */

const STATUS_BAR_HEIGHT = Platform.OS === 'android' ? StatusBar.currentHeight || 24 : 0
const BOTTOM_SAFE_HEIGHT = Platform.OS === 'android' ? 24 : 0 // Adjust if using gesture navigation

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        paddingTop: STATUS_BAR_HEIGHT + 16,
        paddingBottom: BOTTOM_SAFE_HEIGHT + 16,
        paddingHorizontal: 16
    },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },

    header: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
    backArrow: { fontSize: 50, marginRight: 12 },
    headerTitle: { fontSize: 24, fontWeight: '600', marginTop: 10 },

    dateList: { marginVertical: 12 },
    dateBox: {
        width: 60,
        height: 80,
        borderRadius: 12,
        backgroundColor: '#F1F1F1',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 8
    },
    dateActive: { backgroundColor: '#007AFF' },
    dateDay: { fontSize: 16, fontWeight: '700', color: '#000' },
    dateMonth: { fontSize: 12 },
    dateYear: { fontSize: 12 },

    fuelRow: { flexDirection: 'row', marginVertical: 16 },
    fuelBig: {
        flex: 1,
        backgroundColor: '#E9F4FF',
        borderRadius: 16,
        padding: 16,
        alignItems: 'center'
    },
    bigValue: { fontSize: 32, fontWeight: '700' },
    unit: { fontSize: 14 },
    cardLabel: { color: '#777' },
    avgmileage: { marginTop: 12 },

    fuelRight: { flex: 1, justifyContent: 'space-between', marginLeft: 12 },
    statBox: {
        backgroundColor: '#F7F7F7',
        padding: 10,
        borderRadius: 12,
        marginTop: 5
    },
    statLabel: { fontSize: 12, color: '#777' },
    statValue: { fontSize: 14, fontWeight: '600' },

    sectionTitle: { fontSize: 16, fontWeight: '600', marginVertical: 12 },

    summaryRow: { flexDirection: 'row', justifyContent: 'space-between' },
    summaryBox: {
        flex: 1,
        backgroundColor: '#F7F7F7',
        padding: 12,
        borderRadius: 12,
        marginRight: 8
    },
    summaryTitle: { fontSize: 12, color: '#777' },
    summaryValue: { fontSize: 16, fontWeight: '700' },
    summarySub: { fontSize: 11, color: '#999' },

    progressRow: { marginBottom: 12 },
    progressHeader: { flexDirection: 'row', justifyContent: 'space-between' },
    progressBar: {
        height: 6,
        backgroundColor: '#E5E5E5',
        borderRadius: 6,
        marginTop: 6
    },
    progressFill: {
        height: 6,
        backgroundColor: '#007AFF',
        borderRadius: 6
    },

    loader: { marginVertical: 20, flex: 1, justifyContent: 'center', alignItems: 'center' }
})
