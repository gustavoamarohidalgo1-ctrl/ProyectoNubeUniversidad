import Foundation

enum MockCatalog {
    static let cities: [String] = ["Lima"]
    static let genres: [String] = ["Todos", "Acción", "Ciencia Ficción", "Drama", "Fantasía", "Terror", "Animación"]

    static let dates: [(iso: String, short: String, full: String)] = [
        ("2026-11-25", "Hoy", "Hoy · Mié 25 Nov"),
        ("2026-11-26", "Jue 26", "Jue 26 Nov (Estrenos)"),
        ("2026-11-27", "Vie 27", "Vie 27 Nov"),
        ("2026-12-01", "Mar 01", "Mar 01 Dic (Martes Loco)"),
    ]

    static let cinemas: [CinemaComplex] = [
        CinemaComplex(
            id: "cp-san-miguel",
            name: "CP San Miguel",
            shortName: "San Miguel",
            city: "Lima",
            district: "San Miguel",
            address: "Av. La Marina 2000, Plaza San Miguel",
            distanceKm: "1.4 km",
            telemetryCode: "CP-SanMiguel-Lima",
            formats: [.d2, .d3, .xtreme, .prime, .infinity],
            screens: 14
        ),
        CinemaComplex(
            id: "cp-miraflores",
            name: "CP Alcázar (Miraflores)",
            shortName: "Alcázar",
            city: "Lima",
            district: "Miraflores",
            address: "Av. Santa Cruz 814, Miraflores",
            distanceKm: "3.2 km",
            telemetryCode: "CP-Miraflores-Lima",
            formats: [.d2, .d3, .prime],
            screens: 9
        ),
        CinemaComplex(
            id: "cp-primavera",
            name: "CP Primavera",
            shortName: "Primavera",
            city: "Lima",
            district: "San Borja",
            address: "Av. Angamos Este 2681, Real Plaza Primavera",
            distanceKm: "4.1 km",
            telemetryCode: "CP-Primavera-Lima",
            formats: [.d2, .d3, .xtreme],
            screens: 12
        ),
        CinemaComplex(
            id: "cp-salaverry",
            name: "CP Salaverry",
            shortName: "Salaverry",
            city: "Lima",
            district: "Jesús María",
            address: "Av. Salaverry 2370, Real Plaza Salaverry",
            distanceKm: "2.8 km",
            telemetryCode: "CP-Salaverry-Lima",
            formats: [.d2, .d3, .prime, .screenx, .infinity],
            screens: 10
        ),
        CinemaComplex(
            id: "cp-san-borja",
            name: "CP La Rambla San Borja",
            shortName: "San Borja",
            city: "Lima",
            district: "San Borja",
            address: "Av. Javier Prado Este 2050, La Rambla",
            distanceKm: "4.6 km",
            telemetryCode: "CP-SanBorja-Lima",
            formats: [.d2, .d3, .prime],
            screens: 11
        ),
        CinemaComplex(
            id: "cp-centro-civico",
            name: "CP Centro Cívico",
            shortName: "Centro Cívico",
            city: "Lima",
            district: "Cercado de Lima",
            address: "Av. Garcilaso de la Vega 1337, Real Plaza",
            distanceKm: "5.3 km",
            telemetryCode: "CP-CentroCivico-Lima",
            formats: [.d2, .d3],
            screens: 8
        ),
        CinemaComplex(
            id: "cp-norte",
            name: "CP Norte",
            shortName: "CP Norte",
            city: "Lima",
            district: "Independencia",
            address: "Av. Alfredo Mendiola 3698, MegaPlaza",
            distanceKm: "8.7 km",
            telemetryCode: "CP-Norte-Lima",
            formats: [.d2, .d3, .xtreme],
            screens: 13
        ),
        CinemaComplex(
            id: "cp-puruchuco",
            name: "CP Puruchuco",
            shortName: "Puruchuco",
            city: "Lima",
            district: "Ate",
            address: "Av. Nicolás Ayllón 4770, Real Plaza Puruchuco",
            distanceKm: "9.4 km",
            telemetryCode: "CP-Puruchuco-Lima",
            formats: [.d2, .d3, .xtreme, .screenx],
            screens: 12
        ),
    ]

    static let movies: [Movie] = [
        Movie(
            id: "mov-amanecer",
            title: "Los Juegos del Hambre: Amanecer en la Cosecha",
            subtitle: "El Quincuagésimo Vasallaje de los Veinticinco",
            status: .cartelera,
            badge: .estreno,
            releaseDate: "19 Nov 2026",
            genre: "Ciencia Ficción · Acción",
            primaryGenre: "Ciencia Ficción",
            durationMin: 148,
            rating: "+14",
            director: "Francis Lawrence",
            synopsis: "Al amanecer de la cosecha de los quincuagésimos Juegos del Hambre, Haymitch Abernathy lucha por sobrevivir a una arena diseñada para quebrar la esperanza de Panem.",
            posterAsset: "poster_amanecer_cosecha",
            heroAsset: "poster_amanecer_cosecha",
            formats: [.d2, .xtreme, .prime, .screenx, .infinity],
            languages: ["DOB", "SUB"]
        ),
        Movie(
            id: "mov-gran-sangre",
            title: "La Gran Sangre: Ojo x Ojo",
            subtitle: "El regreso del escuadrón más icónico de Lima",
            status: .cartelera,
            badge: .estreno,
            releaseDate: "19 Nov 2026",
            genre: "Acción · Thriller Peruano",
            primaryGenre: "Acción",
            durationMin: 118,
            rating: "+14",
            director: "Jorge Carmona",
            synopsis: "Dragón, Mandril y Tony Blades vuelven a reunirse veinte años después en las calles nocturnas de Lima para ejecutar una misión decisiva donde el honor y la lealtad están en juego.",
            posterAsset: "poster_gran_sangre",
            heroAsset: "poster_gran_sangre",
            formats: [.d2, .xtreme, .prime],
            languages: ["DOB"]
        ),
        Movie(
            id: "mov-rocky",
            title: "Yo Soy Rocky",
            subtitle: "La historia detrás del guion que cambió el cine",
            status: .cartelera,
            badge: .estreno,
            releaseDate: "19 Nov 2026",
            genre: "Drama · Biográfico",
            primaryGenre: "Drama",
            durationMin: 132,
            rating: "+14",
            director: "Peter Farrelly",
            synopsis: "Filadelfia, 1975. Un actor desconocido escribe en tres días un guion sobre un boxeador de barrio y se niega a venderlo a menos que le permitan protagonizarlo.",
            posterAsset: "poster_yo_soy_rocky",
            heroAsset: "poster_yo_soy_rocky",
            formats: [.d2, .prime],
            languages: ["SUB", "DOB"]
        ),
        Movie(
            id: "mov-ebenezer",
            title: "Ebenezer: Los Fantasmas de la Navidad",
            subtitle: "Un viaje mágico por el Londres victoriano",
            status: .cartelera,
            badge: .estreno,
            releaseDate: "12 Nov 2026",
            genre: "Fantasía · Familiar",
            primaryGenre: "Fantasía",
            durationMin: 114,
            rating: "APT",
            director: "Ti West",
            synopsis: "En una víspera navideña helada en Londres, Ebenezer Scrooge recibe la visita de tres espíritus luminosos que cambiarán su destino para siempre.",
            posterAsset: "poster_ebenezer",
            heroAsset: "poster_ebenezer",
            formats: [.d2, .d3, .prime],
            languages: ["DOB", "SUB"]
        ),
        Movie(
            id: "mov-godzilla",
            title: "Godzilla Minus Zero",
            subtitle: "El titán emerge del Pacífico",
            status: .cartelera,
            badge: .estreno,
            releaseDate: "05 Nov 2026",
            genre: "Acción · Sci-Fi",
            primaryGenre: "Acción",
            durationMin: 129,
            rating: "+14",
            director: "Takashi Yamazaki",
            synopsis: "Una anomalía electromagnética en la fosa del Pacífico despierta una amenaza monumental en formatos XTREME, INFINITY y SCREENX.",
            posterAsset: "poster_godzilla",
            heroAsset: "poster_godzilla",
            formats: [.d2, .xtreme, .screenx, .prime, .infinity],
            languages: ["SUB", "DOB"]
        ),
        Movie(
            id: "mov-clayface",
            title: "Clayface",
            subtitle: "Ningún rostro es permanente",
            status: .cartelera,
            badge: nil,
            releaseDate: "12 Nov 2026",
            genre: "Terror Psicológico",
            primaryGenre: "Terror",
            durationMin: 116,
            rating: "+18",
            director: "James Watkins",
            synopsis: "Un actor de cine clásico recurre a un suero experimental que le permite moldear su propia carne como arcilla en una pesadilla noir bajo la lluvia.",
            posterAsset: "poster_clayface",
            heroAsset: "poster_clayface",
            formats: [.d2, .prime],
            languages: ["SUB", "DOB"]
        ),
        Movie(
            id: "mov-coquito",
            title: "Coquito: La Película",
            subtitle: "El libro que enseñó a leer al Perú",
            status: .proximos,
            badge: .preventa,
            releaseDate: "03 Dic 2026",
            genre: "Drama · Familiar Peruano",
            primaryGenre: "Drama",
            durationMin: 108,
            rating: "APT",
            director: "Ani Alva Helfer",
            synopsis: "Inspirada en la vida del maestro arequipeño Everardo Zapata Santillana, creador del entrañable libro Coquito que marcó a generaciones.",
            posterAsset: "poster_coquito",
            heroAsset: "poster_coquito",
            formats: [.d2, .prime],
            languages: ["DOB"]
        ),
        Movie(
            id: "mov-hechizo",
            title: "Hechizo: Bienvenidos a Hexe",
            subtitle: "La magia despierta más allá de las nubes",
            status: .proximos,
            badge: .proximo,
            releaseDate: "26 Nov 2026",
            genre: "Animación · Aventura",
            primaryGenre: "Animación",
            durationMin: 102,
            rating: "APT",
            director: "Kelsey Mann",
            synopsis: "Dos hermanos abren un portal hacia Hexe, un castillo de cristal flotante rodeado de luciérnagas doradas.",
            posterAsset: "poster_hechizo",
            heroAsset: "poster_hechizo",
            formats: [.d2, .d3],
            languages: ["DOB"]
        ),
    ]

    static let heroSlides: [HeroSlide] = [
        HeroSlide(
            id: "hero-1",
            movieId: "mov-amanecer",
            title: "Amanecer en la Cosecha",
            subtitle: "Los Juegos del Hambre · Ya en cines",
            ctaLabel: "Mira el Trailer",
            imageAsset: "poster_amanecer_cosecha",
            isPrimeFood: false
        ),
        HeroSlide(
            id: "hero-2",
            movieId: "mov-gran-sangre",
            title: "La Gran Sangre",
            subtitle: "Ojo x Ojo · Orgullo Cine Peruano",
            ctaLabel: "Mira el Trailer",
            imageAsset: "poster_gran_sangre",
            isPrimeFood: false
        ),
        HeroSlide(
            id: "hero-3",
            movieId: "mov-godzilla",
            title: "Godzilla Minus Zero",
            subtitle: "Vívelo en XTREME & INFINITY",
            ctaLabel: "Mira el Trailer",
            imageAsset: "poster_godzilla",
            isPrimeFood: false
        ),
    ]

    static let combos: [ComboItem] = [
        ComboItem(
            id: "combo-2-ol",
            name: "Combo 2 Olé",
            category: .combos,
            description: "El favorito para compartir en pareja: 1 Canchita Gigante (Dulce, Salada o Mixta) + 2 Bebidas Grandes 32 oz.",
            price: 42.50,
            socioPrice: 36.00,
            badge: "Más vendido",
            itemsIncluded: ["1 Canchita Gigante", "2 Bebidas 32 oz"],
            visual: .combo2Magenta,
            imageAsset: "dulceria_combo_2",
            customizablePopcorn: true,
            customizableDrink: true
        ),
        ComboItem(
            id: "combo-1-ol",
            name: "Combo 1 Personal",
            category: .combos,
            description: "Ideal para disfrutar tu estreno favorito: 1 Canchita Grande recién hecha + 1 Bebida Grande 32 oz a elección.",
            price: 29.00,
            socioPrice: 24.50,
            badge: nil,
            itemsIncluded: ["1 Canchita Grande", "1 Bebida 32 oz"],
            visual: .combo1Blue,
            imageAsset: "dulceria_combo_1",
            customizablePopcorn: true,
            customizableDrink: true
        ),
        ComboItem(
            id: "combo-3-fam",
            name: "Combo Familiar 4",
            category: .combos,
            description: "Para vivir la experiencia completa en familia: 2 Canchitas Gigantes + 4 Bebidas 22 oz + 1 Nachos con Queso.",
            price: 78.00,
            socioPrice: 67.50,
            badge: "Ahorra 15%",
            itemsIncluded: ["2 Canchitas Gigantes", "4 Bebidas 22 oz", "1 Nachos"],
            visual: .combo3Green,
            imageAsset: "dulceria_combo_familiar",
            customizablePopcorn: true,
            customizableDrink: true
        ),
        ComboItem(
            id: "combo-prime-charrua",
            name: "Hot Dog Charrúa",
            category: .prime,
            description: "Lanzamiento gourmet de Salas Prime: pan brioche tostado, salchicha artesanal, queso derretido, chimichurri y papas al hilo.",
            price: 34.00,
            socioPrice: 29.00,
            badge: "Nuevo Prime",
            itemsIncluded: ["Hot Dog Charrúa", "Papas al hilo", "Salsas"],
            visual: .primeHotDog,
            imageAsset: "dulceria_hotdog_charrua",
            customizablePopcorn: false,
            customizableDrink: true
        ),
        ComboItem(
            id: "combo-prime-americano",
            name: "Hot Dog Americano",
            category: .prime,
            description: "Clásico americano con queso cheddar fundido, tocino ahumado crocante y salsa barbacoa servido directo en tu butaca Prime.",
            price: 34.00,
            socioPrice: 29.00,
            badge: "Nuevo Prime",
            itemsIncluded: ["Hot Dog Americano", "Cheddar & Tocino", "Bebida 22 oz"],
            visual: .primeHotDog,
            imageAsset: "dulceria_hotdog_americano",
            customizablePopcorn: false,
            customizableDrink: true
        ),
        ComboItem(
            id: "canchita-gigante",
            name: "Canchita Gigante Mixta",
            category: .canchita,
            description: "Lo mejor de dos mundos en un solo balde: mitad dulce acaramelada recién hecha y mitad salada con mantequilla.",
            price: 25.00,
            socioPrice: 21.00,
            badge: nil,
            itemsIncluded: ["1 Balde Gigante Mixto"],
            visual: .popcornBucket,
            imageAsset: "dulceria_canchita_mixta",
            customizablePopcorn: true,
            customizableDrink: false
        ),
        ComboItem(
            id: "nachos-queso",
            name: "Nachos Doble Queso",
            category: .snacks,
            description: "Totopos crujientes de maíz acompañados de dos pocillos de salsa de queso cheddar tibio y rodajas de jalapeños.",
            price: 19.50,
            socioPrice: 16.50,
            badge: nil,
            itemsIncluded: ["Totopos de maíz", "2 Salsas Cheddar"],
            visual: .nachos,
            imageAsset: "dulceria_nachos_queso",
            customizablePopcorn: false,
            customizableDrink: false
        ),
        ComboItem(
            id: "gaseosa-32oz",
            name: "Gaseosa Grande 32 oz",
            category: .snacks,
            description: "Inca Kola, Pepsi, Pepsi Zero, 7Up o Concordia bien helada. Opción Sin Azúcar disponible en todos los cines.",
            price: 13.50,
            socioPrice: 11.50,
            badge: nil,
            itemsIncluded: ["1 Vaso 32 oz a elección"],
            visual: .sodaCup,
            imageAsset: "dulceria_bebida_grande",
            customizablePopcorn: false,
            customizableDrink: true
        ),
    ]

    static let socioRewards: [SocioReward] = [
        SocioReward(
            id: "rew-cumple",
            title: "Entrada Cumpleaños 2D",
            subtitle: "Beneficio gratuito Socio Clásico",
            pointsCost: 0,
            discountSoles: 21.50,
            icon: "birthday.cake.fill",
            badge: "GRATIS"
        ),
        SocioReward(
            id: "rew-combo1",
            title: "Descuento Combo 1 OL",
            subtitle: "Ahorra S/ 10.00 en Dulcería online",
            pointsCost: 150,
            discountSoles: 10.00,
            icon: "popcorn.fill",
            badge: "150 PTS"
        ),
        SocioReward(
            id: "rew-entrada2d",
            title: "Entrada 2D Socio",
            subtitle: "Bono S/ 15.00 en cualquier complejo Lima",
            pointsCost: 180,
            discountSoles: 15.00,
            icon: "ticket.fill",
            badge: "180 PTS"
        ),
        SocioReward(
            id: "rew-prime",
            title: "Upgrade Sala PRIME",
            subtitle: "S/ 20.00 de descuento en butaca reclinable",
            pointsCost: 250,
            discountSoles: 20.00,
            icon: "chair.lounge.fill",
            badge: "250 PTS"
        ),
    ]

    static func showtimes(for movie: Movie, cinema: CinemaComplex, dateISO: String, dateLabel: String) -> [Showtime] {
        let slots: [(String, CinemaFormat, String, String, Double, Int)] = [
            ("14:20", .d2, "DOB", "Sala 4", 21.50, 48),
            ("16:40", .d2, "DOB", "Sala 4", 23.00, 32),
            ("18:20", .xtreme, "SUB", "Sala XTREME 1", 32.00, 14),
            ("19:15", .infinity, "SUB", "Sala INFINITY", 34.00, 26),
            ("19:45", .d2, "SUB", "Sala 7", 24.50, 11),
            ("20:30", .prime, "SUB", "Sala PRIME 2", 46.00, 9),
            ("21:50", .d2, "DOB", "Sala 5", 24.50, 41),
        ]

        let isMartes = dateISO == "2026-12-01"

        return slots.enumerated().compactMap { idx, slot in
            let formatOK = slot.1 == .d2 || (movie.formats.contains(slot.1) && cinema.formats.contains(slot.1))
            let langOK = movie.languages.contains(slot.2)
            guard formatOK && langOK else { return nil }
            let price = isMartes ? (slot.4 * 0.65 * 100).rounded() / 100 : slot.4
            return Showtime(
                id: "\(movie.id)-\(cinema.id)-\(dateISO)-\(idx)",
                movieId: movie.id,
                cinemaId: cinema.id,
                dateLabel: dateLabel,
                dateISO: dateISO,
                time: slot.0,
                format: slot.1,
                language: slot.2,
                room: slot.3,
                basePrice: price,
                seatsAvailable: slot.5
            )
        }
    }
}
