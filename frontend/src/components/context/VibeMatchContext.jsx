import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";


const VibeMatchContext = createContext();


export function VibeMatchProvider({ children }) {


  /* =========================================
     AI RESULT
  ========================================= */

  const [result, setResult] = useState(null);


  /* =========================================
     PROMPT
  ========================================= */

  const [prompt, setPrompt] = useState("");


  /* =========================================
     LANGUAGE
  ========================================= */

  const [language, setLanguage] = useState(() => {

    return (
      localStorage.getItem(
        "vibeLanguage"
      ) || "Any"
    );

  });


  /* =========================================
     MOOD
  ========================================= */

  const [mood, setMood] = useState(() => {

    return (
      localStorage.getItem(
        "vibeMood"
      ) || "Any"
    );

  });


  /* =========================================
     GENRE
  ========================================= */

  const [genre, setGenre] = useState(() => {

    return (
      localStorage.getItem(
        "vibeGenre"
      ) || "Any"
    );

  });


  /* =========================================
     SAVE LANGUAGE
  ========================================= */

  useEffect(() => {

    localStorage.setItem(
      "vibeLanguage",
      language
    );

  }, [language]);


  /* =========================================
     SAVE MOOD
  ========================================= */

  useEffect(() => {

    localStorage.setItem(
      "vibeMood",
      mood
    );

  }, [mood]);


  /* =========================================
     SAVE GENRE
  ========================================= */

  useEffect(() => {

    localStorage.setItem(
      "vibeGenre",
      genre
    );

  }, [genre]);


  /* =========================================
     CONTEXT
  ========================================= */

  return (

    <VibeMatchContext.Provider
      value={{

        /* Result */

        result,
        setResult,


        /* Prompt */

        prompt,
        setPrompt,


        /* Language */

        language,
        setLanguage,


        /* Mood */

        mood,
        setMood,


        /* Genre */

        genre,
        setGenre,

      }}
    >

      {children}

    </VibeMatchContext.Provider>

  );

}


export function useVibeMatch() {

  return useContext(
    VibeMatchContext
  );

}