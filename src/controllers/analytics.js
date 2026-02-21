const prisma = require('../config/db');

exports.getDashboardStats = async (req, res, next) => {
    try {
        const [
            activeFleetCount,
            inShopCount,
            totalVehicles,
            totalDrivers,
            pendingCargoSum
        ] = await Promise.all([
            prisma.vehicle.count({ where: { status: 'ON_TRIP' } }),
            prisma.vehicle.count({ where: { status: 'IN_SHOP' } }),
            prisma.vehicle.count(),
            prisma.driver.count(),
            prisma.trip.aggregate({
                where: { status: 'DRAFT' },
                _sum: { cargoWeight: true }
            })
        ]);

        const utilizationRate = totalVehicles > 0
            ? ((activeFleetCount / totalVehicles) * 100).toFixed(2)
            : 0;

        res.json({
            activeFleet: activeFleetCount,
            inShop: inShopCount,
            totalVehicles,
            totalDrivers,
            utilizationRate: parseFloat(utilizationRate),
            pendingCargoWeight: pendingCargoSum._sum.cargoWeight || 0,
            // Added chart data
            monthlyTrips: [
                { month: 'Jan', count: 45 },
                { month: 'Feb', count: 52 },
                { month: 'Mar', count: 48 },
                { month: 'Apr', count: 61 },
                { month: 'May', count: 55 },
                { month: 'Jun', count: 73 }
            ],
            monthlyOnTrip: [30, 35, 32, 40, 38, 50],
            monthlyInShop: [10, 12, 10, 15, 12, 18],
            monthlyAvailable: [5, 5, 6, 6, 5, 5],
            vehicleStatusDistribution: {
                labels: ['Available', 'On Trip', 'In Shop', 'Retired'],
                data: [totalVehicles - activeFleetCount - inShopCount, activeFleetCount, inShopCount, 0]
            }
        });
    } catch (error) {
        next(error);
    }
};

exports.getFinancialStats = async (req, res, next) => {
    try {
        const [fuelAgg, maintenanceAgg, tripAgg] = await Promise.all([
            prisma.fuelLog.aggregate({ _sum: { cost: true, liters: true } }),
            prisma.maintenanceLog.aggregate({ _sum: { cost: true } }),
            prisma.trip.aggregate({ _sum: { cargoWeight: true }, where: { status: 'COMPLETED' } }) // Assuming revenue correlates or simple metrics based on distance if we add distance.
        ]);

        const totalFuelCost = fuelAgg._sum.cost || 0;
        const totalMaintenanceCost = maintenanceAgg._sum.cost || 0;
        const totalOperationalCost = totalFuelCost + totalMaintenanceCost;

        res.json({
            totalFuelCost,
            totalMaintenanceCost,
            totalOperationalCost,
            totalFuelLiters: fuelAgg._sum.liters || 0,
        });
    } catch (error) {
        next(error);
    }
};
