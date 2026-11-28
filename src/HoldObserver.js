export class HoldObserver {
    notify(reservation) {
        throw new Error("notify() must be implemented by a hold observer");
    }
}
