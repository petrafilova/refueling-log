import { NextFunction, Request, Response } from 'express';
import { DateTime } from 'luxon';

import Vehicle from '../models/database/vehicle';
import VehicleFuel from '../models/database/vehicleFuel';
import FuelLog from '../models/database/fuelLog';
import ExpenseLog from '../models/database/expenseLog';
import ExpenseType from '../models/database/expenseType';

// Exports the user's data as a car-log-2 backup (format "car-log-backup", version 1).
const wallClock = (date: Date) => DateTime.fromJSDate(date).setZone('Europe/Bratislava').toFormat("yyyy-MM-dd'T'HH:mm:ss");
const km = (mileage: number | string) => Math.round(Number(mileage));
const fuel = (value: string) => (value === 'GASOLINE' ? 'PETROL' : value);

export const exportData = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const vehicles = await Vehicle.findAll({
            where: { username: req.username },
            include: [
                { model: VehicleFuel, include: [FuelLog] },
                { model: ExpenseLog, include: [ExpenseType] }
            ],
            order: [['id', 'ASC']]
        });

        const backup = {
            format: 'car-log-backup',
            version: 1,
            vehicles: vehicles
                .map((v) => v.get({ plain: true }) as Vehicle)
                .map((v) => ({
                    manufacturer: v.brand,
                    model: v.model,
                    firstRegistration: v.dateOfReg ? String(v.dateOfReg) : null,
                    licensePlate: v.licensePlateNo,
                    vin: v.vin ?? null,
                    colour: v.color ?? null,
                    fuels: v.vehicleFuel.map((vf) => fuel(vf.fuel)),
                    refuelings: v.vehicleFuel.flatMap((vf) =>
                        vf.fuelLog.map((log) => ({
                            fuel: fuel(vf.fuel),
                            amount: String(log.quantity),
                            totalCost: String(log.totalPrice),
                            odometer: km(log.mileage),
                            dateTime: wallClock(log.dateTime),
                            fullTank: log.full,
                            missed: log.previousMissing
                        }))
                    ),
                    expenses: v.expenseLog.map((log) => ({
                        expenseType: log.type.name,
                        price: String(log.price),
                        odometer: km(log.mileage),
                        dateTime: wallClock(log.dateTime),
                        description: log.comment ?? null
                    }))
                }))
        };
        res.status(200).attachment('car-log-backup.json').json(backup);
    } catch (err) {
        next(err);
    }
};
