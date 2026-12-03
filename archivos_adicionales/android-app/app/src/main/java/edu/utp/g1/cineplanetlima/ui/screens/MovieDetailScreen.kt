package edu.utp.g1.cineplanetlima.ui.screens

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import edu.utp.g1.cineplanetlima.data.MockCatalog
import edu.utp.g1.cineplanetlima.model.Movie
import edu.utp.g1.cineplanetlima.state.CineplanetViewModel
import edu.utp.g1.cineplanetlima.theme.CineplanetColors
import edu.utp.g1.cineplanetlima.theme.formatSoles
import edu.utp.g1.cineplanetlima.ui.components.HDImage

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun MovieDetailScreen(
    movie: Movie,
    vm: CineplanetViewModel,
    onBack: () -> Unit
) {
    var activeTab by remember { mutableIntStateOf(0) } // 0 = Comprar, 1 = Detalle
    val dateOpt = MockCatalog.dates[vm.selectedDateIndex]
    val showtimes = remember(movie.id, vm.selectedCinema.id, vm.selectedDateIndex) {
        MockCatalog.showtimesFor(movie, vm.selectedCinema, dateOpt)
    }
    val cityCinemas = remember(vm.selectedCity) {
        MockCatalog.cinemas.filter { it.city == vm.selectedCity }.ifEmpty { MockCatalog.cinemas }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(CineplanetColors.Canvas)
            .navigationBarsPadding()
    ) {
        // White top nav bar
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .background(CineplanetColors.White)
                .statusBarsPadding()
                .height(54.dp)
                .padding(horizontal = 6.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            IconButton(onClick = onBack) {
                Icon(Icons.AutoMirrored.Rounded.ArrowBack, contentDescription = "Volver", tint = CineplanetColors.Navy)
            }
            Text(
                text = "Películas",
                color = CineplanetColors.Navy,
                fontSize = 18.sp,
                fontWeight = FontWeight.ExtraBold
            )
        }

        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
        ) {
            // 16:9 Trailer Hero Banner (matching Google Play Android Slide 5)
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(220.dp)
            ) {
                HDImage(
                    resId = MockCatalog.drawableResFor(movie.posterKey),
                    contentDescription = movie.title,
                    contentScale = ContentScale.Crop,
                    modifier = Modifier.fillMaxSize()
                )
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .background(
                            Brush.verticalGradient(
                                listOf(Color.Black.copy(alpha = 0.25f), Color(0xE6061630))
                            )
                        )
                )
                Column(
                    modifier = Modifier
                        .align(Alignment.TopCenter)
                        .padding(top = 24.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .size(48.dp)
                            .clip(CircleShape)
                            .background(Color.White.copy(alpha = 0.22f))
                            .border(1.5.dp, Color.White, CircleShape),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(Icons.Rounded.PlayArrow, null, tint = Color.White, modifier = Modifier.size(30.dp))
                    }
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(4.dp))
                            .background(Color.White.copy(alpha = 0.92f))
                            .padding(horizontal = 8.dp, vertical = 2.dp)
                    ) {
                        Text("HD TRAILER", color = CineplanetColors.Navy, fontSize = 9.5.sp, fontWeight = FontWeight.Black)
                    }
                }

                Column(
                    modifier = Modifier
                        .align(Alignment.BottomStart)
                        .padding(16.dp)
                ) {
                    Text(
                        text = movie.title,
                        color = Color.White,
                        fontSize = 20.sp,
                        fontWeight = FontWeight.ExtraBold,
                        lineHeight = 24.sp
                    )
                    Text(
                        text = "${movie.genre} | ${movie.durationMin} min | ${movie.rating}",
                        color = Color.White.copy(alpha = 0.88f),
                        fontSize = 12.sp
                    )
                }
            }

            // Sub-tabs: Comprar | Detalle
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(CineplanetColors.White)
            ) {
                listOf("Comprar", "Detalle").forEachIndexed { idx, label ->
                    val active = activeTab == idx
                    Column(
                        modifier = Modifier
                            .weight(1f)
                            .clickable { activeTab = idx },
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Text(
                            text = label,
                            color = if (active) CineplanetColors.Crimson else CineplanetColors.TextSecondary,
                            fontSize = 14.sp,
                            fontWeight = if (active) FontWeight.ExtraBold else FontWeight.SemiBold,
                            modifier = Modifier.padding(vertical = 13.dp)
                        )
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(3.dp)
                                .background(if (active) CineplanetColors.Crimson else Color.Transparent)
                        )
                    }
                }
            }
            HorizontalDivider(color = CineplanetColors.Divider)

            if (activeTab == 0) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(14.dp)
                ) {
                    // Date selector chips
                    Text("Selecciona la fecha", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = CineplanetColors.Navy)
                    LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        itemsIndexed(MockCatalog.dates) { idx, opt ->
                            val selected = idx == vm.selectedDateIndex
                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(if (selected) CineplanetColors.Navy else CineplanetColors.White)
                                    .border(1.dp, if (selected) CineplanetColors.Navy else CineplanetColors.Divider, RoundedCornerShape(10.dp))
                                    .clickable { vm.selectedDateIndex = idx }
                                    .padding(horizontal = 12.dp, vertical = 8.dp)
                            ) {
                                Text(
                                    text = opt.fullLabel,
                                    color = if (selected) Color.White else CineplanetColors.TextPrimary,
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.Bold
                                )
                            }
                        }
                    }

                    // Cinema selector chips
                    Text("Complejo Cineplanet (${vm.selectedCity})", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = CineplanetColors.Navy)
                    LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        items(cityCinemas) { cinema ->
                            val selected = cinema.id == vm.selectedCinema.id
                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(if (selected) CineplanetColors.Crimson else CineplanetColors.White)
                                    .border(1.dp, if (selected) CineplanetColors.Crimson else CineplanetColors.Divider, RoundedCornerShape(10.dp))
                                    .clickable { vm.selectedCinema = cinema }
                                    .padding(horizontal = 12.dp, vertical = 8.dp)
                            ) {
                                Text(
                                    text = cinema.name,
                                    color = if (selected) Color.White else CineplanetColors.Navy,
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.Bold
                                )
                            }
                        }
                    }

                    // Showtimes grouped by format
                    Surface(
                        shape = RoundedCornerShape(16.dp),
                        color = CineplanetColors.White,
                        shadowElevation = 2.dp
                    ) {
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(14.dp),
                            verticalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column {
                                    Text(vm.selectedCinema.name, fontSize = 15.sp, fontWeight = FontWeight.ExtraBold, color = CineplanetColors.Navy)
                                    Text(
                                        text = "${vm.selectedCinema.address} · ${vm.selectedCinema.district}",
                                        fontSize = 11.sp,
                                        color = CineplanetColors.TextMuted
                                    )
                                }
                            }
                            HorizontalDivider(color = CineplanetColors.Divider)

                            val grouped = showtimes.groupBy { "${it.format.label} · ${it.language}" }
                            grouped.forEach { (groupLabel, list) ->
                                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                    Text(
                                        text = groupLabel,
                                        fontSize = 12.sp,
                                        fontWeight = FontWeight.ExtraBold,
                                        color = CineplanetColors.Crimson
                                    )
                                    FlowRow(
                                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                                        verticalArrangement = Arrangement.spacedBy(8.dp)
                                    ) {
                                        list.forEach { show ->
                                            Column(
                                                modifier = Modifier
                                                    .clip(RoundedCornerShape(10.dp))
                                                    .background(Color(0xFFF8FAFC))
                                                    .border(1.2.dp, CineplanetColors.Navy, RoundedCornerShape(10.dp))
                                                    .clickable {
                                                        vm.startBooking(movie, vm.selectedCinema, show)
                                                    }
                                                    .padding(horizontal = 14.dp, vertical = 9.dp),
                                                horizontalAlignment = Alignment.CenterHorizontally
                                            ) {
                                                Text(
                                                    text = show.time,
                                                    color = CineplanetColors.Navy,
                                                    fontSize = 14.sp,
                                                    fontWeight = FontWeight.ExtraBold
                                                )
                                                Text(
                                                    text = formatSoles(show.basePrice),
                                                    color = CineplanetColors.TextSecondary,
                                                    fontSize = 10.5.sp,
                                                    fontWeight = FontWeight.SemiBold
                                                )
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            } else {
                // Detalle tab
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Surface(shape = RoundedCornerShape(16.dp), color = CineplanetColors.White) {
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(16.dp),
                            verticalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Text("Sinopsis", fontSize = 16.sp, fontWeight = FontWeight.ExtraBold, color = CineplanetColors.Navy)
                            Text(movie.synopsis, fontSize = 13.5.sp, color = CineplanetColors.TextPrimary, lineHeight = 20.sp)
                            HorizontalDivider(color = CineplanetColors.Divider)
                            Text("Director", fontSize = 14.sp, fontWeight = FontWeight.Bold, color = CineplanetColors.Navy)
                            Text(movie.director, fontSize = 13.5.sp, color = CineplanetColors.TextSecondary)
                            Text("Estreno", fontSize = 14.sp, fontWeight = FontWeight.Bold, color = CineplanetColors.Navy)
                            Text(movie.releaseDate, fontSize = 13.5.sp, color = CineplanetColors.TextSecondary)
                            Text("Formatos disponibles", fontSize = 14.sp, fontWeight = FontWeight.Bold, color = CineplanetColors.Navy)
                            FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                movie.formats.forEach { fmt ->
                                    Box(
                                        modifier = Modifier
                                            .clip(RoundedCornerShape(6.dp))
                                            .background(CineplanetColors.Canvas)
                                            .padding(horizontal = 8.dp, vertical = 4.dp)
                                    ) {
                                        Text(fmt.label, fontSize = 11.sp, fontWeight = FontWeight.Bold, color = CineplanetColors.Navy)
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
