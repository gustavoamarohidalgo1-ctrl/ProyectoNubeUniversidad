package edu.utp.g1.cineplanetlima

import android.app.Activity
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Fastfood
import androidx.compose.material.icons.outlined.Home
import androidx.compose.material.icons.outlined.MoreHoriz
import androidx.compose.material.icons.outlined.Movie
import androidx.compose.material.icons.outlined.Theaters
import androidx.compose.material.icons.rounded.Fastfood
import androidx.compose.material.icons.rounded.Home
import androidx.compose.material.icons.rounded.MoreHoriz
import androidx.compose.material.icons.rounded.Movie
import androidx.compose.material.icons.rounded.Theaters
import androidx.compose.material3.Badge
import androidx.compose.material3.BadgedBox
import androidx.compose.material3.Icon
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.SideEffect
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.view.WindowCompat
import androidx.lifecycle.viewmodel.compose.viewModel
import edu.utp.g1.cineplanetlima.model.MainTab
import edu.utp.g1.cineplanetlima.state.CineplanetViewModel
import edu.utp.g1.cineplanetlima.theme.CineplanetColors
import edu.utp.g1.cineplanetlima.theme.CineplanetTheme
import edu.utp.g1.cineplanetlima.ui.components.CineplanetTopHeader
import edu.utp.g1.cineplanetlima.ui.components.HDImageCache
import edu.utp.g1.cineplanetlima.ui.screens.BookingFlowScreen
import edu.utp.g1.cineplanetlima.ui.screens.CinemasScreen
import edu.utp.g1.cineplanetlima.ui.screens.DulceriaScreen
import edu.utp.g1.cineplanetlima.ui.screens.HomeScreen
import edu.utp.g1.cineplanetlima.ui.screens.MayiChatScreen
import edu.utp.g1.cineplanetlima.ui.screens.MoreScreen
import edu.utp.g1.cineplanetlima.ui.screens.MovieDetailScreen
import edu.utp.g1.cineplanetlima.ui.screens.MoviesScreen
import edu.utp.g1.cineplanetlima.ui.screens.ObservabilityCloudScreen
import edu.utp.g1.cineplanetlima.ui.screens.PassesScreen
import edu.utp.g1.cineplanetlima.ui.screens.PromotionsScreen
import edu.utp.g1.cineplanetlima.ui.screens.SearchScreen
import edu.utp.g1.cineplanetlima.ui.screens.SocioModalScreen

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge(
            statusBarStyle = SystemBarStyle.light(
                android.graphics.Color.TRANSPARENT,
                android.graphics.Color.TRANSPARENT
            ),
            navigationBarStyle = SystemBarStyle.light(
                android.graphics.Color.TRANSPARENT,
                android.graphics.Color.TRANSPARENT
            )
        )
        setContent {
            CineplanetTheme {
                CineplanetAppRoot()
            }
        }
    }
}

@Composable
fun CineplanetAppRoot(vm: CineplanetViewModel = viewModel()) {
    val context = LocalContext.current
    LaunchedEffect(Unit) {
        HDImageCache.preloadAll(context.resources)
    }

    val isDarkTopBar = vm.showObservabilityScreen || vm.showMayiDialog
    val view = LocalView.current
    SideEffect {
        val window = (view.context as? Activity)?.window
        if (window != null) {
            WindowCompat.getInsetsController(window, view).isAppearanceLightStatusBars = !isDarkTopBar
        }
    }

    val hasOverlay = vm.activeBookingMovie != null ||
        vm.showObservabilityScreen ||
        vm.showPromotionsScreen ||
        vm.showPassesScreen ||
        vm.showMayiDialog ||
        vm.showSocioModal ||
        vm.showSearchSheet ||
        vm.selectedMovieForDetail != null

    BackHandler(enabled = hasOverlay) {
        when {
            vm.activeBookingMovie != null -> vm.closeBooking()
            vm.showObservabilityScreen -> vm.showObservabilityScreen = false
            vm.showPromotionsScreen -> vm.showPromotionsScreen = false
            vm.showPassesScreen -> vm.showPassesScreen = false
            vm.showMayiDialog -> vm.showMayiDialog = false
            vm.showSocioModal -> vm.showSocioModal = false
            vm.showSearchSheet -> vm.showSearchSheet = false
            vm.selectedMovieForDetail != null -> vm.selectedMovieForDetail = null
        }
    }

    Box(modifier = Modifier.fillMaxSize()) {
        Scaffold(
            containerColor = CineplanetColors.Canvas,
            topBar = {
                CineplanetTopHeader(
                    title = when (vm.selectedTab) {
                        MainTab.INICIO -> null
                        MainTab.PELICULAS -> "Películas"
                        MainTab.CINES -> "Cines"
                        MainTab.DULCERIA -> "Dulcería"
                        MainTab.MAS -> "Más"
                    },
                    socioInitials = vm.socioInitials,
                    showSearch = vm.selectedTab != MainTab.DULCERIA && vm.selectedTab != MainTab.MAS,
                    onSocioClick = { vm.showSocioModal = true },
                    onSearchClick = { vm.showSearchSheet = true }
                )
            },
            bottomBar = {
                NavigationBar(
                    containerColor = CineplanetColors.White,
                    tonalElevation = 6.dp
                ) {
                    MainTab.entries.forEach { tab ->
                        val selected = vm.selectedTab == tab
                        val icon = when (tab) {
                            MainTab.INICIO -> if (selected) Icons.Rounded.Home else Icons.Outlined.Home
                            MainTab.PELICULAS -> if (selected) Icons.Rounded.Movie else Icons.Outlined.Movie
                            MainTab.CINES -> if (selected) Icons.Rounded.Theaters else Icons.Outlined.Theaters
                            MainTab.DULCERIA -> if (selected) Icons.Rounded.Fastfood else Icons.Outlined.Fastfood
                            MainTab.MAS -> if (selected) Icons.Rounded.MoreHoriz else Icons.Outlined.MoreHoriz
                        }
                        NavigationBarItem(
                            selected = selected,
                            onClick = { vm.selectedTab = tab },
                            icon = {
                                if (tab == MainTab.DULCERIA && vm.totalComboCount > 0) {
                                    BadgedBox(
                                        badge = {
                                            Badge(
                                                containerColor = CineplanetColors.Crimson,
                                                contentColor = Color.White
                                            ) {
                                                Text(
                                                    text = vm.totalComboCount.toString(),
                                                    fontSize = 9.sp,
                                                    fontWeight = FontWeight.Black
                                                )
                                            }
                                        }
                                    ) {
                                        Icon(icon, contentDescription = tab.label)
                                    }
                                } else {
                                    Icon(icon, contentDescription = tab.label)
                                }
                            },
                            label = {
                                Text(
                                    text = tab.label,
                                    fontSize = 10.5.sp,
                                    fontWeight = if (selected) FontWeight.ExtraBold else FontWeight.Medium
                                )
                            },
                            colors = NavigationBarItemDefaults.colors(
                                selectedIconColor = CineplanetColors.Navy,
                                selectedTextColor = CineplanetColors.Navy,
                                indicatorColor = Color(0xFFDCEAFE),
                                unselectedIconColor = CineplanetColors.TextMuted,
                                unselectedTextColor = CineplanetColors.TextMuted
                            )
                        )
                    }
                }
            }
        ) { innerPadding ->
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding)
            ) {
                when (vm.selectedTab) {
                    MainTab.INICIO -> HomeScreen(vm = vm, onOpenMovie = { vm.selectedMovieForDetail = it })
                    MainTab.PELICULAS -> MoviesScreen(vm = vm, onOpenMovie = { vm.selectedMovieForDetail = it })
                    MainTab.CINES -> CinemasScreen(vm = vm)
                    MainTab.DULCERIA -> DulceriaScreen(vm = vm)
                    MainTab.MAS -> MoreScreen(vm = vm)
                }
            }
        }

        // Full-screen stack overlays
        vm.selectedMovieForDetail?.let { movie ->
            MovieDetailScreen(
                movie = movie,
                vm = vm,
                onBack = { vm.selectedMovieForDetail = null }
            )
        }
        if (vm.activeBookingMovie != null && vm.activeBookingShowtime != null) {
            BookingFlowScreen(
                vm = vm,
                onClose = { vm.closeBooking() }
            )
        }
        if (vm.showSocioModal) {
            SocioModalScreen(
                vm = vm,
                onClose = { vm.showSocioModal = false }
            )
        }
        if (vm.showSearchSheet) {
            SearchScreen(
                vm = vm,
                onSelectMovie = { vm.selectedMovieForDetail = it },
                onClose = { vm.showSearchSheet = false }
            )
        }
        if (vm.showMayiDialog) {
            MayiChatScreen(
                vm = vm,
                onBack = { vm.showMayiDialog = false }
            )
        }
        if (vm.showPromotionsScreen) {
            PromotionsScreen(
                vm = vm,
                onBack = { vm.showPromotionsScreen = false }
            )
        }
        if (vm.showPassesScreen) {
            PassesScreen(
                vm = vm,
                onBack = { vm.showPassesScreen = false }
            )
        }
        if (vm.showObservabilityScreen) {
            ObservabilityCloudScreen(
                vm = vm,
                onBack = { vm.showObservabilityScreen = false }
            )
        }
    }
}
