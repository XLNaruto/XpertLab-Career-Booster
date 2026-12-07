/**
 * Step 5 of the multi-step registration wizard in Register.tsx: course, enrollment type,
 * batch day/time, area, joining date and device (own laptop vs. institute computer).
 */
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { useFormContext, Controller } from "react-hook-form";
import Select from "react-select";
import DatePicker from "react-date-picker";
import moment from "moment";
import "react-date-picker/dist/DatePicker.css";
import "react-calendar/dist/Calendar.css";
import { selectStyles, labelClass, errorClass } from "./styles";
import { courseDetailsSchema } from "./schemas";
import type { RegisterFormData } from "./types";
import type { StepHandle } from "./PersonalDetails";
import { apiHeader, postData } from "@/utils/ApiHelper";
import { toasterrormsg, toastsuccessmsg } from "@/utils/reusable";

// react-select option shape.
type Option = { value: string; label: string };

/** onSaved: called after a successful save so Register.tsx can advance. */
type CourseDetailsProps = {
  onSaved?: () => void;
};

// CERTIFICATE_ONLY hides and clears the area/batch/device fields.
const enrollmentTypeOptions: Option[] = [
  { value: "TRAINING", label: "Training" },
  { value: "CERTIFICATE_ONLY", label: "Certificate" },
];

// Stored in hasLaptop: 0 = uses an institute computer (computerId required), 1 = own laptop.
const deviceAvailabilityOptions = [
  { value: 0, label: "Computer" },
  { value: 1, label: "Laptop" },
];

/** Step 5 form; uses the shared wizard form via useFormContext and exposes save() via ref. */
const CourseDetails = forwardRef<StepHandle, CourseDetailsProps>(
  ({ onSaved }, ref) => {
    const methods = useFormContext<RegisterFormData>();
    const {
      control,
      formState: { errors },
    } = methods;

    const [courseList, setCourseList] = useState<Option[]>([]);
    const [traineeAreaList, setTraineeAreaList] = useState<Option[]>([]);
    const [batchDayList, setBatchDayList] = useState<Option[]>([]);
    const [batchTimeList, setBatchTimeList] = useState<Option[]>([]);
    const [computerList, setComputerList] = useState<Option[]>([]);
    // The trainee's own course, from their saved course detail. master/course/list
    // only returns active courses, so a duration the admin removed or switched off
    // is missing there; it's added to the dropdown as an extra option instead.
    const [savedCourse, setSavedCourse] = useState<Option | null>(null);
    const submittedRef = useRef(false);
    const fetchedForRef = useRef<string>("");

    const traineeId = methods.watch("traineeId");
    const hasLaptop = methods.watch("hasLaptop");
    const enrollmentType = methods.watch("enrollmentType");

    // true when Certificate is selected — hides the 4 fields
    const isCertificateOnly = enrollmentType === "CERTIFICATE_ONLY";

    // Dropdown loaders (all master/* list endpoints, elevel 2): course, batch day, timing, area, computer.
    const courseListApiCall = async () => {
      const response: any = await postData(
        "master/course/list",
        {},
        apiHeader(false, 2),
      );
      if (
        String(response?.status) === "200" &&
        String(response.data?.status) === "200"
      ) {
        const opt: Option[] = (response.data.data?.list || []).map(
          (val: any) => ({
            value: String(val.coursedurationId),
            label: val.courseName,
          }),
        );
        setCourseList(opt);
      } else {
        toasterrormsg(response?.data?.message || "Something went wrong");
      }
    };

    // Batch label is built as "Monday - Friday" from startDay/endDay.
    const batchDayListApiCall = async () => {
      const response: any = await postData(
        "master/batch/list",
        {},
        apiHeader(false, 2),
      );
      if (
        String(response?.status) === "200" &&
        String(response.data?.status) === "200"
      ) {
        const opt: Option[] = (response.data.data?.list || []).map(
          (val: any) => {
            const startDay = val.startDay
              ? val.startDay.charAt(0) + val.startDay.slice(1).toLowerCase()
              : "";
            const endDay = val.endDay
              ? val.endDay.charAt(0) + val.endDay.slice(1).toLowerCase()
              : "";
            const range =
              startDay && endDay ? `${startDay} - ${endDay}` : startDay || endDay;
            return { value: String(val.batchId), label: range };
          },
        );
        setBatchDayList(opt);
      } else {
        toasterrormsg(response?.data?.message || "Something went wrong");
      }
    };

    // Timing label is formatted as "09:00 AM - 11:00 AM".
    const batchTimeListApiCall = async () => {
      const response: any = await postData(
        "master/timing/list",
        {},
        apiHeader(false, 2),
      );
      if (
        String(response?.status) === "200" &&
        String(response.data?.status) === "200"
      ) {
        const opt: Option[] = (response.data.data?.list || []).map(
          (val: any) => {
            const from = moment(val.from, "HH:mm:ss").format("hh:mm A");
            const to = moment(val.to, "HH:mm:ss").format("hh:mm A");
            return { value: String(val.timingId), label: `${from} - ${to}` };
          },
        );
        setBatchTimeList(opt);
      } else {
        toasterrormsg(response?.data?.message || "Something went wrong");
      }
    };

    const traineeAreaListApiCall = async () => {
      const response: any = await postData(
        "master/area/list",
        {},
        apiHeader(false, 2),
      );
      if (
        String(response?.status) === "200" &&
        String(response.data?.status) === "200"
      ) {
        const opt: Option[] = (response.data.data?.list || []).map(
          (val: any) => ({
            value: String(val.traineeareaId),
            label: val.name,
          }),
        );
        setTraineeAreaList(opt);
      } else {
        toasterrormsg(response?.data?.message || "Something went wrong");
      }
    };

    const computerListApiCall = async () => {
      const response: any = await postData(
        "master/computer/list",
        {},
        apiHeader(false, 2),
      );
      if (
        String(response?.status) === "200" &&
        String(response.data?.status) === "200"
      ) {
        const opt: Option[] = (response.data.data?.list || []).map(
          (val: any) => ({ value: String(val.computerId), label: val.computer }),
        );
        setComputerList(opt);
      } else {
        toasterrormsg(response?.data?.message || "Something went wrong");
      }
    };

    // On mount: load all dropdown options.
    useEffect(() => {
      courseListApiCall();
      traineeAreaListApiCall();
      batchDayListApiCall();
      batchTimeListApiCall();
      computerListApiCall();
    }, []);

    // When enrollment type switches to Certificate, clear the hidden fields
    useEffect(() => {
      if (isCertificateOnly) {
        methods.setValue("traineeArea", "");
        methods.setValue("batchDay", "");
        methods.setValue("batchTime", "");
        methods.setValue("hasLaptop", null as any);
        methods.setValue("computerId", "");
        methods.clearErrors(["traineeArea", "batchDay", "batchTime", "hasLaptop", "computerId"]);
      }
    }, [isCertificateOnly]);

    /** Prefills the form from the trainee's latest course record ("trainee/coursedetail/getLatest"). */
    const traineeCourseDetailApiCall = async (id: string) => {
      const param = { traineeId: id };
      const response: any = await postData(
        "trainee/coursedetail/getLatest",
        param,
        apiHeader(false, 2),
      );
      if (
        String(response?.status) === "200" &&
        String(response.data?.status) === "200"
      ) {
        const data = response.data.data || {};
        setSavedCourse(
          data.coursedurationId && data.courseName
            ? { value: String(data.coursedurationId), label: data.courseName }
            : null,
        );
        methods.reset({
          ...methods.getValues(),
          traineecourseId: data.traineecourseId ? String(data.traineecourseId) : "",
          course: data.coursedurationId ? String(data.coursedurationId) : "",
          enrollmentType: data.enrollmentType || "",
          traineeArea: data.traineeareaId ? String(data.traineeareaId) : "",
          batchDay: data.batchId ? String(data.batchId) : "",
          batchTime: data.timingId ? String(data.timingId) : "",
          joiningDate: data.startDate ? new Date(data.startDate) : null,
          hasLaptop:
            data.hasLaptop === true || data.hasLaptop === 1
              ? 1
              : data.hasLaptop === false || data.hasLaptop === 0
              ? 0
              : null,
          computerId: data.computerId ? String(data.computerId) : "",
        });
      }
    };

    // When traineeId is known, prefill saved course details once per id.
    useEffect(() => {
      if (traineeId && fetchedForRef.current !== traineeId) {
        fetchedForRef.current = traineeId;
        traineeCourseDetailApiCall(traineeId);
      }
    }, [traineeId]);

    // Active courses plus the trainee's saved course if it is no longer active.
    const courseOptions =
      savedCourse && !courseList.some((o) => o.value === savedCourse.value)
        ? [...courseList, savedCourse]
        : courseList;

    // Live re-validation of this step's fields after the first Save attempt.
    useEffect(() => {
      const sub = methods.watch((_v, { name }) => {
        if (!name || !submittedRef.current) return;
        if (
          ![
            "course",
            "enrollmentType",
            "traineeArea",
            "batchDay",
            "batchTime",
            "joiningDate",
            "hasLaptop",
            "computerId",
          ].includes(name)
        )
          return;
        const result = courseDetailsSchema.safeParse(methods.getValues());
        const issue = result.success
          ? undefined
          : result.error.issues.find((i) => i.path[0] === name);
        if (issue) {
          methods.setError(name as any, {
            type: "manual",
            message: issue.message,
          });
        } else {
          methods.clearErrors(name as any);
        }
      });
      return () => sub.unsubscribe();
    }, [methods]);

    /**
     * save(): validates with courseDetailsSchema, then POSTs JSON to "trainee/coursedetail/save" (elevel 2).
     * traineecourseId 0 = create; the returned id is stored so later saves update the same record.
     */
    useImperativeHandle(
      ref,
      () => ({
        save: async () => {
          submittedRef.current = true;
          const values = methods.getValues();
          const result = courseDetailsSchema.safeParse(values);
          if (!result.success) {
            methods.clearErrors();
            result.error.issues.forEach((issue) => {
              const field = issue.path[0] as keyof RegisterFormData;
              if (field)
                methods.setError(field as any, {
                  type: "manual",
                  message: issue.message,
                });
            });
            return false;
          }

          const v = result.data;
          const payload = {
            traineeId: values.traineeId,
            traineecourseId: values.traineecourseId || 0,
            coursedurationId: v.course,
            enrollmentType: v.enrollmentType,
            // Send empty/null for hidden fields when Certificate
            traineeareaId: isCertificateOnly ? "" : v.traineeArea,
            batchId: isCertificateOnly ? "" : v.batchDay,
            timingId: isCertificateOnly ? "" : v.batchTime,
            startDate: v.joiningDate ? moment(v.joiningDate).format("YYYY-MM-DD") : "",
            hasLaptop: isCertificateOnly ? null : v.hasLaptop,
            computerId: isCertificateOnly ? "" : (v.hasLaptop === 0 ? v.computerId : ""),
          };

          const response: any = await postData(
            "trainee/coursedetail/save",
            payload,
            apiHeader(false, 2),
          );

          if (
            String(response?.status) === "200" &&
            String(response.data?.status) === "200"
          ) {
            const savedId = response.data.data?.traineecourseId;
            if (savedId) methods.setValue("traineecourseId", String(savedId));
            toastsuccessmsg(response.data.message);
            onSaved?.();
            return true;
          }
          const message = response?.data?.message || "Something went wrong";
          // e.g. "This course is not available" — the chosen duration can't be
          // bought any more. Show it on the Course field as well as the toast.
          if (/course is not available/i.test(message)) {
            methods.setError("course", { type: "server", message });
          }
          toasterrormsg(message);
          return false;
        },
      }),
      [methods, onSaved, isCertificateOnly],
    );

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className={labelClass}>
              Course <span className="text-primary">*</span>
            </label>
            <Controller
              name="course"
              control={control}
              render={({ field }) => (
                <Select
                  {...field}
                  options={courseOptions}
                  placeholder="Select Course"
                  styles={selectStyles}
                  value={
                    courseOptions.find((o) => o.value === field.value) || null
                  }
                  onChange={(opt: any) => field.onChange(opt?.value || "")}
                />
              )}
            />
            {errors.course && (
              <p className={errorClass}>{errors.course.message as string}</p>
            )}
          </div>

          <div>
            <label className={labelClass}>
              Enrollment Type <span className="text-primary">*</span>
            </label>
            <Controller
              name="enrollmentType"
              control={control}
              render={({ field }) => (
                <Select
                  {...field}
                  options={enrollmentTypeOptions}
                  placeholder="Select Enrollment Type"
                  styles={selectStyles}
                  value={
                    enrollmentTypeOptions.find((o) => o.value === field.value) ||
                    null
                  }
                  onChange={(opt: any) => field.onChange(opt?.value || "")}
                />
              )}
            />
            {errors.enrollmentType && (
              <p className={errorClass}>
                {errors.enrollmentType.message as string}
              </p>
            )}
          </div>

          {/* ── Hidden when Certificate Only ── */}
          {!isCertificateOnly && (
            <div>
              <label className={labelClass}>
                Trainee Area <span className="text-primary">*</span>
              </label>
              <Controller
                name="traineeArea"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    options={traineeAreaList}
                    placeholder="Trainee Area"
                    styles={selectStyles}
                    value={
                      traineeAreaList.find((o) => o.value === field.value) ||
                      null
                    }
                    onChange={(opt: any) => field.onChange(opt?.value || "")}
                  />
                )}
              />
              {errors.traineeArea && (
                <p className={errorClass}>
                  {errors.traineeArea.message as string}
                </p>
              )}
            </div>
          )}

          {!isCertificateOnly && (
            <div>
              <label className={labelClass}>
                Batch Day <span className="text-primary">*</span>
              </label>
              <Controller
                name="batchDay"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    options={batchDayList}
                    placeholder="Select Batch Day"
                    styles={selectStyles}
                    value={
                      batchDayList.find((o) => o.value === field.value) || null
                    }
                    onChange={(opt: any) => field.onChange(opt?.value || "")}
                  />
                )}
              />
              {errors.batchDay && (
                <p className={errorClass}>{errors.batchDay.message as string}</p>
              )}
            </div>
          )}

          {!isCertificateOnly && (
            <div>
              <label className={labelClass}>
                Batch Time <span className="text-primary">*</span>
              </label>
              <Controller
                name="batchTime"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    options={batchTimeList}
                    placeholder="Select Batch Time"
                    styles={selectStyles}
                    value={
                      batchTimeList.find((o) => o.value === field.value) || null
                    }
                    onChange={(opt: any) => field.onChange(opt?.value || "")}
                  />
                )}
              />
              {errors.batchTime && (
                <p className={errorClass}>{errors.batchTime.message as string}</p>
              )}
            </div>
          )}

          <div>
            <label className={labelClass}>
              Joining Date <span className="text-primary">*</span>
            </label>
            <Controller
              name="joiningDate"
              control={control}
              render={({ field }) => (
                <DatePicker
                  value={field.value}
                  onChange={(val) => field.onChange(val)}
                  format="dd-MM-yyyy"
                  dayPlaceholder="dd"
                  monthPlaceholder="mm"
                  yearPlaceholder="yyyy"
                  clearIcon={null}
                  className="react-date-picker--custom"
                />
              )}
            />
            {errors.joiningDate && (
              <p className={errorClass}>
                {errors.joiningDate.message as string}
              </p>
            )}
          </div>

          {!isCertificateOnly && (
            <div>
              <label className={labelClass}>
                Device Availability <span className="text-primary">*</span>
              </label>
              <Controller
                name="hasLaptop"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    options={deviceAvailabilityOptions}
                    placeholder="Select Device"
                    styles={selectStyles}
                    value={
                      deviceAvailabilityOptions.find(
                        (o) => o.value === field.value,
                      ) || null
                    }
                    onChange={(opt: any) => {
                      const v = opt ? opt.value : null;
                      field.onChange(v);
                      if (v !== 0) methods.setValue("computerId", "");
                    }}
                  />
                )}
              />
              {errors.hasLaptop && (
                <p className={errorClass}>
                  {errors.hasLaptop.message as string}
                </p>
              )}
            </div>
          )}

          {!isCertificateOnly && hasLaptop === 0 && (
            <div>
              <label className={labelClass}>
                Computer <span className="text-primary">*</span>
              </label>
              <Controller
                name="computerId"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    options={computerList}
                    placeholder="Select Computer"
                    styles={selectStyles}
                    value={
                      computerList.find((o) => o.value === field.value) || null
                    }
                    onChange={(opt: any) => field.onChange(opt?.value || "")}
                  />
                )}
              />
              {errors.computerId && (
                <p className={errorClass}>
                  {errors.computerId.message as string}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    );
  },
);

CourseDetails.displayName = "CourseDetails";

export default CourseDetails;