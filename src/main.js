import {LibrarySettings} from "./LibrarySettings.js";
import {EmailAdapter} from "./EmailAdapter.js";
import {EmailService} from "./EmailService.js";
import {Student} from "./Student.js";
import {ReminderScheduler} from "./ReminderScheduler.js";
import {CirculationController} from "./CirculationController.js";
import {Catalog} from "./Catalog.js";


const settings = LibrarySettings.getInstance();
const libraryEmail = "library@example.com";
const notifier = new EmailAdapter(new EmailService(libraryEmail));
const students = []; // Data here
const catalog = new Catalog(null); // Elion's part over here

students.push(new Student('Erion Elezaj',432423,'erionexample@example.com'));
students.push(new Student('Dren Veliu',343433,'drenexample@example.com'));
students.push(new Student('Lorand Pervizaj',123734,'lorand@example.com'));
const circulation = new CirculationController(catalog,settings,notifier);
const reminder = new ReminderScheduler(catalog, settings,notifier);



