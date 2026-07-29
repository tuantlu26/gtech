import React, { createContext, useContext, useState, useCallback } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  useFormValidation,
  type ValidationErrors,
} from "~/features/booking/hooks/useFormValidation";
import { safeNumber } from "~/lib/utils";
import { convertToISODate } from "~/lib/dateUtils";

interface Place {
  id: number;
  name: string;
  code: string;
}

interface SearchFormState {
  fromLocation: string;
  toLocation: string;
  isRoundTrip: boolean;
  departureDate: string;
  returnDate: string;
  numTickets: number;
}

type SearchFormVariant = "homepage" | "search-page";

interface SearchFormContextValue {
  // State
  state: SearchFormState;
  variant: SearchFormVariant;

  // Actions
  setFromLocation: (value: string) => void;
  setToLocation: (value: string) => void;
  setIsRoundTrip: (value: boolean) => void;
  setDepartureDate: (value: string) => void;
  setReturnDate: (value: string) => void;
  setNumTickets: (value: number) => void;
  swapLocations: () => void;
  resetForm: () => void;

  // Validation
  errors: ValidationErrors;
  touched: Record<string, boolean>;
  isValid: boolean;
  hasErrors: boolean;

  // Callback management
  addSubmitSuccessCallback: (callback: () => void) => void;
  removeSubmitSuccessCallback: (callback: () => void) => void;
}

const SearchFormContext = createContext<SearchFormContextValue | undefined>(
  undefined
);

const initialState: SearchFormState = {
  fromLocation: "Bến xe Yên Sở",
  toLocation: "",
  isRoundTrip: false,
  departureDate: "",
  returnDate: "",
  numTickets: 1,
};

interface SearchFormProviderProps {
  children: React.ReactNode;
  variant?: SearchFormVariant;
  initialValues?: Partial<SearchFormState>;
  onSubmitSuccess?: () => void;
}

export const SearchFormProvider: React.FC<SearchFormProviderProps> = ({
  children,
  variant = "homepage",
  initialValues,
  onSubmitSuccess,
}) => {
  // Determine if round trip should be enabled based on initial values
  // Priority: 1. explicit isRoundTrip value, 2. presence of returnDate
  const shouldEnableRoundTrip =
    initialValues?.isRoundTrip ?? (initialValues?.returnDate ? true : false);

  const [state, setState] = useState<SearchFormState>({
    ...initialState,
    ...initialValues,
    // Override isRoundTrip based on logic above
    isRoundTrip: shouldEnableRoundTrip,
    // Ensure numTickets is always a positive number
    numTickets: safeNumber(initialValues?.numTickets, 1),
  });
  const navigate = useNavigate();

  // Callback registry for submit success
  const [submitSuccessCallbacks, setSubmitSuccessCallbacks] = useState<
    (() => void)[]
  >([]);

  // Add submit success callback
  const addSubmitSuccessCallback = useCallback((callback: () => void) => {
    setSubmitSuccessCallbacks((prev) => [...prev, callback]);
  }, []);

  // Remove submit success callback
  const removeSubmitSuccessCallback = useCallback((callback: () => void) => {
    setSubmitSuccessCallbacks((prev) => prev.filter((cb) => cb !== callback));
  }, []);

  const {
    errors,
    touched,
    setFieldTouched,
    setErrors,
    validateForm,
    isValid,
    hasErrors,
  } = useFormValidation();

  // Actions with validation
  const setFromLocation = useCallback(
    (value: string) => {
      setState((prev) => ({ ...prev, fromLocation: value }));
      // Clear error when user starts typing/selecting
      if (errors.fromLocation) {
        setErrors((prev) => ({ ...prev, fromLocation: null }));
      }
    },
    [errors.fromLocation, setErrors]
  );

  const setToLocation = useCallback(
    (value: string) => {
      setState((prev) => ({ ...prev, toLocation: value }));
      // Clear error when user starts typing/selecting
      if (errors.toLocation) {
        setErrors((prev) => ({ ...prev, toLocation: null }));
      }
    },
    [errors.toLocation, setErrors]
  );

  const setIsRoundTrip = useCallback((value: boolean) => {
    setState((prev) => ({
      ...prev,
      isRoundTrip: value,
      // Clear return date when disabling round trip
      returnDate: value ? prev.returnDate : "",
    }));
  }, []);

  const setDepartureDate = useCallback(
    (value: string) => {
      setState((prev) => {
        // Check if return date needs to be cleared using utility function
        let newReturnDate = prev.returnDate;
        if (prev.returnDate && value) {
          const departureDate = new Date(convertToISODate(value));
          const returnDate = new Date(convertToISODate(prev.returnDate));

          // Clear return date if it's not after the new departure date
          if (returnDate <= departureDate) {
            newReturnDate = "";
          }
        }

        return {
          ...prev,
          departureDate: value,
          returnDate: newReturnDate,
        };
      });
      // Clear error when user selects date
      if (errors.departureDate) {
        setErrors((prev) => ({ ...prev, departureDate: null }));
      }
      // Clear return date error if return date was cleared
      if (errors.returnDate) {
        setErrors((prev) => ({ ...prev, returnDate: null }));
      }
    },
    [errors.departureDate, errors.returnDate, setErrors]
  );

  const setReturnDate = useCallback(
    (value: string) => {
      setState((prev) => ({
        ...prev,
        returnDate: value,
        // Automatically enable round trip when return date is set
        isRoundTrip: value ? true : prev.isRoundTrip,
      }));
      // Clear error when user selects date
      if (errors.returnDate) {
        setErrors((prev) => ({ ...prev, returnDate: null }));
      }
    },
    [errors.returnDate, setErrors]
  );

  const setNumTickets = useCallback(
    (value: number) => {
      // Use utility function to ensure safe number conversion
      const safeValue = safeNumber(value, 1);
      setState((prev) => ({ ...prev, numTickets: safeValue }));
      // Clear error when user changes number of tickets
      if (errors.numTickets && safeValue > 0) {
        setErrors((prev) => ({ ...prev, numTickets: null }));
      }
    },
    [errors.numTickets, setErrors]
  );

  const swapLocations = useCallback(() => {
    // Disabled - do nothing since fromLocation is fixed to "Hà Nội"
    return;
  }, []);

  const resetForm = useCallback(() => {
    setState(initialState);
  }, []);

  const contextValue: SearchFormContextValue = {
    state,
    variant,
    setFromLocation,
    setToLocation,
    setIsRoundTrip,
    setDepartureDate,
    setReturnDate,
    setNumTickets,
    swapLocations,
    resetForm,
    errors,
    touched,
    isValid,
    hasErrors,
    addSubmitSuccessCallback,
    removeSubmitSuccessCallback,
  };

  return (
    <SearchFormContext.Provider value={contextValue}>
      {children}
    </SearchFormContext.Provider>
  );
};

export const useSearchForm = (): SearchFormContextValue => {
  const context = useContext(SearchFormContext);
  if (context === undefined) {
    throw new Error("useSearchForm must be used within a SearchFormProvider");
  }
  return context;
};
