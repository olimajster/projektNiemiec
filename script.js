$(function(){
    const rzedy = 8;                    
    const miejsca = 10;                 
    const litery = "ABCDEFGH";          
    const procent_zajetych = 0.2;       
    const limit_miejsc = 6;             

    const cena_standard = 2500;         
    const cena_vip = 3500;              
    const znizka = 0.3;                 
    const pierwszy_rzad_vip = 6;        

    const prefiks_klucza = "kino_seans_";

    const godziny = {
        f1: ["10:00", "13:00", "16:00", "19:00", "22:00"],
        f2: ["09:00", "12:00", "15:00", "18:00", "21:00"],
        f3: ["12:20", "14:50", "17:20", "19:50", "21:20"],
        f4: ["08:05", "10:35", "13:05", "15:35", "17:05", "19:35", "22:05"],
        f5: ["08:10", "10:40", "13:10", "15:40", "17:10", "19:40", "22:10"],
        f6: ["11:30", "14:00", "16:30", "19:00", "21:30"],
        f7: ["09:30", "12:15", "15:00", "17:45", "20:30"],
        f8: ["10:10", "12:40", "15:10", "17:40", "20:10"],
        f9: ["11:00", "13:20", "15:40", "18:00", "20:20"]
    };

    const salaDiv = document.getElementById("sala");
    const listaDiv = document.getElementById("listaBiletow");
    const sumaSpan = document.getElementById("suma");
    const widokFilmow = document.getElementById("widok-filmow");
    const widokGodzin = document.getElementById("widok-godzin");
    const widokSali = document.getElementById("widok-sali");
    const widokBiletow = document.getElementById("widok-biletow");// widok z rezerwacjami
    const listaRezerwacjiDiv = document.getElementById("mojeRezerwacje");// tu trafiają karty rezerwacji
    const godzinyDiv = document.getElementById("godziny");
    const tytulFilmu = document.getElementById("tytulFilmu");
    const tytulSeansu = document.getElementById("tytulSeansu");
    const alertLimit = document.getElementById("alertLimit");

    const podsumowanieKarta = document.getElementById("podsumowanie");
    const dalej = document.getElementById("dalej");
    const formularz = document.getElementById("formularz");
    const poleImie = document.getElementById("validationCustom01");
    const poleNazwisko = document.getElementById("validationCustom02");
    const poleTelefon = document.getElementById("validationCustomUsername");
    const poleEmail = document.getElementById("validationCustom03");
    const poleRegulamin = document.getElementById("invalidCheck");
    const potwierdzenie = document.getElementById("potwierdzenie");
    const potwierdzenieTresc = document.getElementById("potwierdzenieTresc");

    const reImie = /^[A-Za-ząćęłńóśźżĄĆĘŁŃÓŚŹŻ]{2,}$/;
    const reEmail = /^\S+@(gmail\.com|wp\.pl|onet\.pl|interia\.pl|outlook\.com|o2\.pl|yahoo\.com)$/i;
    const reTelefon = /^\d{9}$/;

    const sale = {};            
    const bilety = {};          
    const rezerwacje = {};      

    let aktualnySeans = "";     
    let aktualnyOpis = "";      
    let etap = "wybor";         

    //Zwraca sale 8x10 (losowo zajętych 20% miejsc)
    function losujSale(){
        const razem = rzedy * miejsca;
        const liczbaZajetych = Math.round(razem * procent_zajetych);

        const indeksy = [];
        for(let i = 0; i < razem; i++){
            indeksy.push(i);
        }

        //Tasowanie sali
        for(let i = indeksy.length - 1; i > 0; i--){
            const j = Math.floor(Math.random() * (i + 1));
            const temp = indeksy[i];
            indeksy[i] = indeksy[j];
            indeksy[j] = temp;
        }

        const zajete = indeksy.slice(0, liczbaZajetych);
        const sala = [];
        for(let r = 0; r < rzedy; r++){
            sala[r] = [];
            for(let m = 0; m < miejsca; m++){
                sala[r][m] = zajete.includes(r * miejsca + m) ? "zajete" : "wolne";
            }
        }
        return sala;
    }

    //Zapisywanie sali i rezerwacji seansu
    function zapiszSeans(idSeansu){
        const doZapisu = [];
        for(let r = 0; r < rzedy; r++){
            doZapisu[r] = [];
            for(let m = 0; m < miejsca; m++){
                doZapisu[r][m] = sale[idSeansu][r][m] === "zajete" ? "zajete" : "wolne";
            }
        }
        try{
            localStorage.setItem(prefiks_klucza + idSeansu, JSON.stringify({
                sala: doZapisu,
                rezerwacje: rezerwacje[idSeansu]
            }));
        }catch(e){

        }
    }

    //Wszytuje seans z ls gdy go nie ma zwraca null
    function wczytajSeans(idSeansu){
        try{
            const tekst = localStorage.getItem(prefiks_klucza + idSeansu);
            if(!tekst){
                return null;
            }
            const dane = JSON.parse(tekst);
            if(!dane || !Array.isArray(dane.sala) || dane.sala.length !== rzedy){
                return null;
            }
            for(let r = 0; r < rzedy; r++){
                if(!Array.isArray(dane.sala[r]) || dane.sala[r].length !== miejsca){
                    return null;
                }
            }
            if(!Array.isArray(dane.rezerwacje)){
                dane.rezerwacje = [];
            }
            return dane;
        }catch(e){
            return null;
        }
    }

    //Każdy bilet domyślnie jest ustawiony na normalny
    function utworzBilety(){
        const typy = [];
        for(let r = 0; r < rzedy; r++){
            typy[r] = [];
            for(let m = 0; m < miejsca; m++){
                typy[r][m] = "normalny";
            }
        }
        return typy;
    }

    function liczCene(r, typ){
        const baza = r >= pierwszy_rzad_vip ? cena_vip : cena_standard;
        if(typ === "ulgowy"){
            return Math.round(baza * (1 - znizka));
        }
        return baza;
    }

    function formatujCene(grosze){
        return (grosze / 100).toFixed(2).replace(".", ",") + " zł";
    }

    function Miejsca(status){
        const baza = "btn btn-sm w-100 ";
        if(status === "zajete") return baza + "btn-secondary";
        if(status === "wybrane") return baza + "btn-primary";
        return baza + "btn-outline-success";
    }

    //Liczy ile miejsc jest wybrane
    function liczWybrane(idFilmu){
        const stan = sale[idFilmu];
        let ile = 0;
        for(let r = 0; r < rzedy; r++){
            for(let m = 0; m < miejsca; m++){
                if(stan[r][m] === "wybrane"){
                    ile++;
                }
            }
        }
        return ile;
    }

    //Pokazuje i ukrywa przysik Dalej oraz formularz i potwierdzenie
    function ustawEtap(nowyEtap){
        etap = nowyEtap;
        dalej.classList.toggle("d-none", etap !== "wybor");
        formularz.classList.toggle("d-none", etap !== "formularz");
        potwierdzenie.classList.toggle("d-none", etap !== "potwierdzone");
        podsumowanieKarta.classList.toggle("d-none", etap === "potwierdzone");
    }
    //Lista wybranych miejsc bilet cena i suma
    function aktualizujPodsumowanie(idFilmu){
        const stan = sale[idFilmu];
        const typy = bilety[idFilmu];
        listaDiv.innerHTML = "";
        let suma = 0;
        let ile = 0;

        for(let r = 0; r < rzedy; r++){
            for(let m = 0; m < miejsca; m++){
                if(stan[r][m] === "wybrane"){
                    const cena = liczCene(r, typy[r][m]);
                    suma += cena;
                    ile++;

                    const wiersz = document.createElement("div");
                    wiersz.className = "d-flex justify-content-between align-items-center mb-2";

                    const lewa = document.createElement("div");
                    lewa.className = "d-flex align-items-center gap-2";

                    const opis = document.createElement("span");
                    opis.className = "fw-semibold";
                    opis.textContent = litery[r] + (m + 1);
                    lewa.appendChild(opis);

                    if(r >= pierwszy_rzad_vip){
                        const vip = document.createElement("span");
                        vip.className = "badge text-bg-warning";
                        vip.textContent = "VIP";
                        lewa.appendChild(vip);
                    }

                    const select = document.createElement("select");
                    select.className = "form-select form-select-sm w-auto";

                    const opcjaNormalny = document.createElement("option");
                    opcjaNormalny.value = "normalny";
                    opcjaNormalny.textContent = "normalny";
                    select.appendChild(opcjaNormalny);

                    const opcjaUlgowy = document.createElement("option");
                    opcjaUlgowy.value = "ulgowy";
                    opcjaUlgowy.textContent = "ulgowy";
                    select.appendChild(opcjaUlgowy);

                    select.value = typy[r][m];
                    select.addEventListener("change", function(){
                        typy[r][m] = select.value;
                        aktualizujPodsumowanie(idFilmu);
                    });
                    lewa.appendChild(select);

                    const cenaSpan = document.createElement("span");
                    cenaSpan.textContent = formatujCene(cena);

                    wiersz.appendChild(lewa);
                    wiersz.appendChild(cenaSpan);
                    listaDiv.appendChild(wiersz);
                }
            }
        }

        if(ile === 0){
            listaDiv.textContent = "Nie wybrano jeszcze żadnego miejsca.";
        }
        sumaSpan.textContent = formatujCene(suma);

        dalej.disabled = ile === 0;
        if(etap === "formularz" && ile === 0){
            ustawEtap("wybor");
        }
    }

    function rysujSale(idFilmu){
        const stan = sale[idFilmu];
        const typy = bilety[idFilmu];
        salaDiv.innerHTML = "";

        for(let r = 0; r < rzedy; r++){
            const rzad = document.createElement("div");
            rzad.className = "row g-1 mb-1 align-items-center";

            const literaLewa = document.createElement("div");
            literaLewa.className = "col-1 text-center fw-bold";
            literaLewa.textContent = litery[r];
            rzad.appendChild(literaLewa);

            for(let m = 0; m < miejsca; m++){
                const kolumna = document.createElement("div");
                kolumna.className = "col";
                if(m === miejsca / 2 - 1){
                    kolumna.classList.add("me-3");
                }

                const btn = document.createElement("button");
                btn.type = "button";
                btn.textContent = m + 1;
                btn.title = litery[r] + (m + 1);
                btn.className = Miejsca(stan[r][m]);

                if(stan[r][m] === "zajete"){
                    btn.disabled = true;
                }else{
                    btn.addEventListener("click", function(){
                        if(stan[r][m] !== "wybrane" && liczWybrane(idFilmu) >= limit_miejsc){
                            alertLimit.classList.remove("d-none");
                            return;
                        }

                        stan[r][m] = stan[r][m] === "wybrane" ? "wolne" : "wybrane";
                        typy[r][m] = "normalny";
                        btn.className = Miejsca(stan[r][m]);
                        aktualizujPodsumowanie(idFilmu);
                    });
                }

                kolumna.appendChild(btn);
                rzad.appendChild(kolumna);
            }

            const literaPrawa = document.createElement("div");
            literaPrawa.className = "col-1 text-center fw-bold";
            literaPrawa.textContent = litery[r];
            rzad.appendChild(literaPrawa);

            salaDiv.appendChild(rzad);
        }

        aktualizujPodsumowanie(idFilmu);
    }

    function ustawStan(pole, ok){
        pole.classList.toggle("is-valid", ok);
        pole.classList.toggle("is-invalid", !ok);
        return ok;
    }

    function sprawdzImie(){
        const v = poleImie.value.trim();
        return ustawStan(poleImie, v.length >= 2 && reImie.test(v));
    }

    function sprawdzNazwisko(){
        const v = poleNazwisko.value.trim();
        return ustawStan(poleNazwisko, v.length >= 2 && reImie.test(v));
    }

    function sprawdzTelefon(){
        const v = poleTelefon.value.replace(/\s/g, "");
        return ustawStan(poleTelefon, reTelefon.test(v));
    }

    function sprawdzEmail(){
        return ustawStan(poleEmail, reEmail.test(poleEmail.value.trim()));
    }

    function sprawdzRegulamin(){
        return ustawStan(poleRegulamin, poleRegulamin.checked);
    }

    function resetujFormularz(){
        formularz.reset();
        const pola = [poleImie, poleNazwisko, poleTelefon, poleEmail, poleRegulamin];
        for(let i = 0; i < pola.length; i++){
            pola[i].classList.remove("is-valid", "is-invalid");
        }
    }

    //Potwierdzenie rezerwacji
    function dodajLinie(tekst, klasa){
        const p = document.createElement("p");
        p.className = klasa || "mb-1";
        p.textContent = tekst;
        potwierdzenieTresc.appendChild(p);
    }

    //Wybrane miejsca są zajęte, zapisują się w ls i pokazuje sie potwierdzenie
    function zarezerwuj(){
        const stan = sale[aktualnySeans];
        const typy = bilety[aktualnySeans];
        const lista = [];
        const miejscaRezerwacji = [];
        let suma = 0;

        for(let r = 0; r < rzedy; r++){
            for(let m = 0; m < miejsca; m++){
                if(stan[r][m] === "wybrane"){
                    const cena = liczCene(r, typy[r][m]);
                    suma += cena;
                    lista.push(litery[r] + (m + 1) + " – " + typy[r][m] + " – " + formatujCene(cena));
                    miejscaRezerwacji.push({miejsce: litery[r] + (m + 1), bilet: typy[r][m], cena: cena});
                    stan[r][m] = "zajete";
                    typy[r][m] = "normalny";
                }
            }
        }

        const numer = "R-" + (100000 + Math.floor(Math.random() * 900000));

        //Dopisanie rezerwacji seansu i zapis w ls
        rezerwacje[aktualnySeans].push({
            numer: numer,
            imie: poleImie.value.trim(),
            nazwisko: poleNazwisko.value.trim(),
            email: poleEmail.value.trim(),
            telefon: poleTelefon.value.replace(/\s/g, ""),
            miejsca: miejscaRezerwacji,
            suma: suma,
            data: new Date().toISOString()
        });
        zapiszSeans(aktualnySeans);

        potwierdzenieTresc.innerHTML = "";
        dodajLinie("Numer rezerwacji: " + numer, "fw-bold mb-2");
        dodajLinie("Seans: " + aktualnyOpis);
        dodajLinie("Imię i nazwisko: " + poleImie.value.trim() + " " + poleNazwisko.value.trim());
        dodajLinie("E-mail: " + poleEmail.value.trim());
        dodajLinie("Telefon: " + poleTelefon.value.replace(/\s/g, ""), "mb-2");
        dodajLinie("Miejsca:", "mb-1 fw-semibold");
        for(let i = 0; i < lista.length; i++){
            dodajLinie(lista[i], "mb-0 ms-3");
        }
        dodajLinie("Do zapłaty: " + formatujCene(suma), "fw-bold mt-2 mb-0");

        ustawEtap("potwierdzone");
        rysujSale(aktualnySeans);
        resetujFormularz();
    }

    function tytulFilmuPoId(idFilmu){
        const przycisk = document.querySelector('.wybierz-godzine[data-film="' + idFilmu + '"]');
        if(przycisk){
            return przycisk.closest(".card").querySelector(".card-title").textContent;
        }
        return idFilmu;
    }

    //Pokazuje rezerwacje seansów z ls od najnowszych 
    function wczytajWszystkieRezerwacje(){
        const wszystkie = [];
        try{
            for(let i = 0; i < localStorage.length; i++){
                const klucz = localStorage.key(i);
                if(klucz.indexOf(prefiks_klucza) !== 0){
                    continue;
                }
                const idSeansu = klucz.slice(prefiks_klucza.length);
                const dane = wczytajSeans(idSeansu);
                if(!dane){
                    continue;
                }
                for(let j = 0; j < dane.rezerwacje.length; j++){
                    wszystkie.push({idSeansu: idSeansu, rezerwacja: dane.rezerwacje[j]});
                }
            }
        }catch(e){

        }

        //Sortowanie biletów (od najnowszych)
        wszystkie.sort(function(a, b){
            const dataA = a.rezerwacja.data ? new Date(a.rezerwacja.data).getTime() : 0;
            const dataB = b.rezerwacja.data ? new Date(b.rezerwacja.data).getTime() : 0;
            return dataB - dataA;
        });
        return wszystkie;
    }

    function dodajWiersz(rodzic, tekst, klasa){
        const p = document.createElement("p");
        p.className = klasa || "mb-1";
        p.textContent = tekst;
        rodzic.appendChild(p);
    }

    function pokazBilety(){
        listaRezerwacjiDiv.innerHTML = "";
        const wszystkie = wczytajWszystkieRezerwacje();

        if(wszystkie.length === 0){
            const info = document.createElement("div");
            info.className = "alert alert-light border text-center";
            info.textContent = "Nie masz jeszcze żadnych rezerwacji.";
            listaRezerwacjiDiv.appendChild(info);
        }

        for(let i = 0; i < wszystkie.length; i++){
            const rez = wszystkie[i].rezerwacja;
            const czesci = wszystkie[i].idSeansu.split("-");
            const idFilmu = czesci[0];
            const godzina = czesci[1];

            const karta = document.createElement("div");
            karta.className = "card w-100 mb-3";

            const naglowek = document.createElement("div");
            naglowek.className = "card-header d-flex justify-content-between align-items-center";
            const tytul = document.createElement("strong");
            tytul.textContent = tytulFilmuPoId(idFilmu) + " – " + godzina;
            const numer = document.createElement("span");
            numer.className = "badge text-bg-success";
            numer.textContent = rez.numer;
            naglowek.appendChild(tytul);
            naglowek.appendChild(numer);
            karta.appendChild(naglowek);

            //Treść biletów (dane klienta, ilość miejsc, typ biletu i cena)
            const cialo = document.createElement("div");
            cialo.className = "card-body";
            dodajWiersz(cialo, "Imię i nazwisko: " + rez.imie + " " + rez.nazwisko);
            dodajWiersz(cialo, "E-mail: " + rez.email);
            dodajWiersz(cialo, "Telefon: " + rez.telefon, "mb-2");
            dodajWiersz(cialo, "Miejsca:", "mb-1 fw-semibold");
            for(let j = 0; j < rez.miejsca.length; j++){
                const m = rez.miejsca[j];
                dodajWiersz(cialo, m.miejsce + " – " + m.bilet + " – " + formatujCene(m.cena), "mb-0 ms-3");
            }
            karta.appendChild(cialo);

            //Data złożenia rezerwacji
            const stopka = document.createElement("div");
            stopka.className = "card-footer d-flex justify-content-between";
            const suma = document.createElement("strong");
            suma.textContent = "Razem: " + formatujCene(rez.suma);
            const data = document.createElement("span");
            data.className = "text-secondary small";
            data.textContent = rez.data ? new Date(rez.data).toLocaleString("pl-PL") : "";
            stopka.appendChild(suma);
            stopka.appendChild(data);
            karta.appendChild(stopka);

            listaRezerwacjiDiv.appendChild(karta);
        }

        widokFilmow.classList.add("d-none");
        widokGodzin.classList.add("d-none");
        widokSali.classList.add("d-none");
        widokBiletow.classList.remove("d-none");
    }

    function pokazGodziny(idFilmu, tytul){
        tytulFilmu.textContent = tytul;
        godzinyDiv.innerHTML = "";

        for(let i = 0; i < godziny[idFilmu].length; i++){
            const godzina = godziny[idFilmu][i];
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "btn btn-outline-primary btn-lg";
            btn.textContent = godzina;
            btn.addEventListener("click", function(){
                pokazSeans(idFilmu + "-" + godzina, tytul + " – " + godzina);
            });
            godzinyDiv.appendChild(btn);
        }

        widokFilmow.classList.add("d-none");
        widokSali.classList.add("d-none");
        widokGodzin.classList.remove("d-none");
    }

    function pokazSeans(idSeansu, opis){
        if(!sale[idSeansu]){
            const zapisany = wczytajSeans(idSeansu);
            if(zapisany){
                sale[idSeansu] = zapisany.sala;
                rezerwacje[idSeansu] = zapisany.rezerwacje;
            }else{
                sale[idSeansu] = losujSale();
                rezerwacje[idSeansu] = [];
                zapiszSeans(idSeansu);
            }
            bilety[idSeansu] = utworzBilety();
        }

        aktualnySeans = idSeansu;
        aktualnyOpis = opis;
        resetujFormularz();
        ustawEtap("wybor");

        tytulSeansu.textContent = opis;
        rysujSale(idSeansu);
        alertLimit.classList.add("d-none");

        widokGodzin.classList.add("d-none");
        widokSali.classList.remove("d-none");
    }

    const przyciskiFilmow = document.querySelectorAll(".wybierz-godzine");
    for(let i = 0; i < przyciskiFilmow.length; i++){
        przyciskiFilmow[i].addEventListener("click", function(e){
            e.preventDefault();
            const idFilmu = this.getAttribute("data-film");
            const tytul = this.closest(".card").querySelector(".card-title").textContent;
            pokazGodziny(idFilmu, tytul);
        });
    }

    dalej.addEventListener("click", function(){
        ustawEtap("formularz");
        poleImie.focus();
    });

    formularz.addEventListener("submit", function(e){
        e.preventDefault();

        const imieOk = sprawdzImie();
        const nazwiskoOk = sprawdzNazwisko();
        const telefonOk = sprawdzTelefon();
        const emailOk = sprawdzEmail();
        const regulaminOk = sprawdzRegulamin();

        if(imieOk && nazwiskoOk && telefonOk && emailOk && regulaminOk){
            zarezerwuj();
        }
    });

    const poleDoSprawdzenia = [
        {pole: poleImie, sprawdz: sprawdzImie, zdarzenie: "input"},
        {pole: poleNazwisko, sprawdz: sprawdzNazwisko, zdarzenie: "input"},
        {pole: poleTelefon, sprawdz: sprawdzTelefon, zdarzenie: "input"},
        {pole: poleEmail, sprawdz: sprawdzEmail, zdarzenie: "input"},
        {pole: poleRegulamin, sprawdz: sprawdzRegulamin, zdarzenie: "change"}
    ];
    for(let i = 0; i < poleDoSprawdzenia.length; i++){
        const p = poleDoSprawdzenia[i];
        p.pole.addEventListener(p.zdarzenie, function(){
            if(p.pole.classList.contains("is-invalid")){
                p.sprawdz();
            }
        });
    }

    document.getElementById("pokazBilety").addEventListener("click", function(e){
        e.preventDefault();
        pokazBilety();
    });

    document.getElementById("wrocZBiletow").addEventListener("click", function(){
        widokBiletow.classList.add("d-none");
        widokFilmow.classList.remove("d-none");
    });

    document.getElementById("nowaRezerwacja").addEventListener("click", function(){
        widokSali.classList.add("d-none");
        widokFilmow.classList.remove("d-none");
    });

    document.getElementById("zamknijAlert").addEventListener("click", function(){
        alertLimit.classList.add("d-none");
    });

    document.getElementById("wrocDoFilmow").addEventListener("click", function(){
        widokGodzin.classList.add("d-none");
        widokFilmow.classList.remove("d-none");
    });

    document.getElementById("wrocDoGodzin").addEventListener("click", function(){
        widokSali.classList.add("d-none");
        widokGodzin.classList.remove("d-none");
    });

    ustawEtap("wybor");
})